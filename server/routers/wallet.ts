import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { validateWallet, getWalletInfo } from '../services/wallet';

export const walletRouter = router({
  validate: publicProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      const result = await validateWallet(input.key);
      if (!result.isValid) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: result.error || 'Invalid wallet',
        });
      }
      return {
        address: result.address,
        balance: result.balance,
      };
    }),

  getInfo: publicProcedure
    .input(z.object({ address: z.string() }))
    .query(async ({ input }) => {
      try {
        return await getWalletInfo(input.address);
      } catch (error) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Failed to retrieve wallet info',
        });
      }
    }),
});
