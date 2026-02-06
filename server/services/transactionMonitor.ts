import { getTransactionStatus } from './blockchain';
import { getTransactionByHash, updateDocumentStatus } from '../db';

export async function monitorTransaction(txHash: string): Promise<void> {
  const transaction = await getTransactionByHash(txHash);
  if (!transaction) {
    return;
  }

  const status = await getTransactionStatus(txHash);

  if (status.status === 'confirmed' && transaction.status !== 'confirmed') {
    await updateDocumentStatus(
      transaction.documentId,
      'confirmed',
      txHash,
      status.blockNumber || undefined,
      status.gasUsed || undefined
    );
  } else if (status.status === 'failed' && transaction.status !== 'failed') {
    await updateDocumentStatus(
      transaction.documentId,
      'failed'
    );
  }
}

export async function monitorPendingTransactions(): Promise<void> {
  return;
}
