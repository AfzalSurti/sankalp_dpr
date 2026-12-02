import { z } from 'zod';

// The fields alone. Kept apart from the rules below because a schema that has
// been through .superRefine() has no .partial() — calling it threw on every
// edit, which is what made Save fail with "Something went wrong".
const letterFields = z.object({
  category: z.enum(['INWARD', 'OUTWARD', 'OTHER']),
  serialLabel: z.string().trim().optional(),
  outwardSequence: z.string().trim().nullish(),
  letterNumber: z.string().trim().optional(),
  letterDate: z.union([z.string(), z.date(), z.null()]).optional(),
  sentBy: z.string().optional(),
  sentTo: z.string().optional(),
  subject: z.string().optional(),
  ccTo: z.string().optional(),
  referredTo: z.string().optional(),
  referredToUserId: z.string().nullish(),
  subjectCategory: z.string().optional(),
  letterLinkUrl: z.string().nullish(),
  needsReply: z.boolean().nullish(),
  replyOfSerial: z.string().nullish(),
  remark: z.string().optional(),
  actionType: z.enum(['FOLLOW_UP', 'REPLY']).nullish(),
});

// rejected here rather than quietly corrected further in
const outwardRules = (v, ctx) => {
  if (v.category === 'OUTWARD' && v.needsReply === true) {
    ctx.addIssue({ code: 'custom', message: 'An outward letter cannot be waiting for a reply' });
  }
  if (v.category === 'OUTWARD' && v.actionType) {
    ctx.addIssue({ code: 'custom', message: 'An outward letter cannot carry an action' });
  }
};

export const letterBody = letterFields.superRefine(outwardRules);
export const letterPatch = letterFields.partial().superRefine(outwardRules);
export const letterInsert = letterFields.partial()
  .extend({ afterSerial: z.string().trim().min(1, 'Say which letter it goes after') })
  .superRefine(outwardRules);
