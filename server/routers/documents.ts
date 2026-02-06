import { z } from 'zod';
import { protectedProcedure, publicProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { generateSHA256Hash } from '../services/crypto';
import { anchorHashToBlockchain, getAddressFromPrivateKey, isValidPrivateKey } from '../services/blockchain';
import { generateComplianceExplanation } from '../services/compliance';
import { generateAuditPDF } from '../services/pdfGenerator';
import { createDocument, getDocumentByHash, getDocumentById, updateDocumentStatus, createTransaction } from '../db';
import { notifyOwner } from '../_core/notification';
import { calculateCreatorFeeInETH, formatETH } from '../services/creatorFees';

export const documentsRouter = router({
  uploadAndAnchor: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1),
        fileData: z.string(),
        walletAddress: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const fileBuffer = Buffer.from(input.fileData, 'base64');
      const fileHash = generateSHA256Hash(fileBuffer);

      const existingDoc = await getDocumentByHash(fileHash);
      if (existingDoc) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Document with this hash already exists',
        });
      }

      const fromAddress = input.walletAddress;

      const doc = await createDocument({
        userId: ctx.user.id,
        fileName: input.fileName,
        fileHash: fileHash,
        fileSize: fileBuffer.length,
        mimeType: 'application/octet-stream',
        status: 'pending',
      });

      try {
        const { txHash, gasPrice, gasLimit, nonce } = await anchorHashToBlockchain(
          fileHash,
          fromAddress,
          ''
        );

        const complianceExplanation = await generateComplianceExplanation(input.fileName, fileHash);

        const pdfResult = await generateAuditPDF(
          {
            fileName: input.fileName,
            fileHash: fileHash,
            timestamp: Math.floor(Date.now() / 1000),
            txHash: txHash,
            blockNumber: null,
            gasUsed: gasLimit,
            complianceExplanation: complianceExplanation,
            algorithm: 'SHA-256',
          },
          ctx.user.id
        );

        await updateDocumentStatus(
          (doc as any).insertId || 0,
          'confirmed',
          txHash,
          undefined,
          gasLimit
        );

        await createTransaction({
          documentId: (doc as any).insertId || 0,
          txHash: txHash,
          fromAddress: fromAddress,
          toAddress: fromAddress,
          gasPrice: gasPrice,
          gasLimit: gasLimit,
          nonce: nonce,
          status: 'pending',
        });

        await notifyOwner({
          title: 'New Document Anchored',
          content: `Document "${input.fileName}" has been anchored to Sepolia blockchain with hash: ${fileHash.substring(0, 16)}...`,
        });

        // Calculate creator fee
        const creatorFeeWei = await calculateCreatorFeeInETH(gasPrice);
        const creatorFeeETH = formatETH(creatorFeeWei);

        return {
          documentId: (doc as any).insertId,
          fileHash: fileHash,
          txHash: txHash,
          auditReportUrl: pdfResult.url,
          complianceExplanation: complianceExplanation,
          status: 'confirmed',
          creatorFeeUSD: 2,
          creatorFeeETH: creatorFeeETH,
          totalGasAndFees: (parseFloat(gasPrice) * parseFloat(gasLimit) / 1e18 + parseFloat(creatorFeeETH)).toFixed(6),
        };
      } catch (error) {
        await updateDocumentStatus((doc as any).insertId || 0, 'failed');
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to anchor document: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    }),

  getDocuments: protectedProcedure.query(async ({ ctx }) => {
    return getDocumentById(ctx.user.id);
  }),

  getDocumentDetails: publicProcedure
    .input(z.object({ fileHash: z.string() }))
    .query(async ({ input }) => {
      const doc = await getDocumentByHash(input.fileHash);
      if (!doc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document not found',
        });
      }
      return doc;
    }),

  verifyDocument: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const fileBuffer = Buffer.from(input.fileData, 'base64');
      const uploadedHash = generateSHA256Hash(fileBuffer);

      const storedDoc = await getDocumentByHash(uploadedHash);

      if (!storedDoc) {
        return {
          isValid: false,
          message: 'No matching document found on blockchain',
          hash: uploadedHash,
        };
      }

      return {
        isValid: true,
        message: 'Document integrity verified',
        hash: uploadedHash,
        documentId: storedDoc.id,
        txHash: storedDoc.txHash,
        blockNumber: storedDoc.blockNumber,
        createdAt: storedDoc.createdAt,
      };
    }),
});
