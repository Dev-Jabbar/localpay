import { Address, address, createNoopSigner, Instruction } from '@solana/kit'
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getTransferCheckedInstruction,
  TOKEN_PROGRAM_ADDRESS,
} from '@solana-program/token'

export const USDC_MINT = address('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU')
export const USDC_DECIMALS = 6

export async function buildUsdcTransfer(from: Address, to: Address, usdc: number): Promise<Instruction[]> {
  const [source] = await findAssociatedTokenPda({ owner: from, tokenProgram: TOKEN_PROGRAM_ADDRESS, mint: USDC_MINT })
  const [destination] = await findAssociatedTokenPda({ owner: to, tokenProgram: TOKEN_PROGRAM_ADDRESS, mint: USDC_MINT })
  const amount = BigInt(Math.round(usdc * 10 ** USDC_DECIMALS))
  const signer = createNoopSigner(from)
  return [
    getCreateAssociatedTokenIdempotentInstruction({ payer: signer, ata: destination, owner: to, mint: USDC_MINT }),
    getTransferCheckedInstruction({ source, mint: USDC_MINT, destination, authority: signer, amount, decimals: USDC_DECIMALS }),
  ]
}
