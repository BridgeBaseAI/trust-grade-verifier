import { invokeLLM } from '../_core/llm';

export async function generateComplianceExplanation(
  fileName: string,
  fileHash: string
): Promise<string> {
  const prompt = `You are a compliance and governance expert. A document has been cryptographically hashed and anchored to a blockchain for audit purposes.

Document Name: ${fileName}
Document Hash (SHA-256): ${fileHash}

Provide a concise (2-3 sentences) explanation of how this blockchain-anchored document hash supports compliance, governance, and audit requirements. Focus on:
- Immutability and tamper-proof nature
- Audit trail transparency
- Regulatory compliance alignment
- Digital governance implications

Keep the explanation professional, clear, and suitable for regulatory stakeholders.`;

  const response = await invokeLLM({
    messages: [
      {
        role: 'system',
        content:
          'You are a compliance and governance expert who explains blockchain-based document verification in clear, professional terms suitable for regulatory stakeholders.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = response.choices[0]?.message.content;

  if (typeof content === 'string') {
    return content.trim();
  }

  return 'This document has been cryptographically hashed and anchored to a public blockchain, creating an immutable audit trail. This ensures document integrity and enables transparent verification for governance and compliance purposes.';
}
