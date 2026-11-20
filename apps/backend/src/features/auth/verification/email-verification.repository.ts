import { User } from "../models/user.model.js";

export async function saveVerificationToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<boolean> {
  const result = await User.updateOne(
    {
      _id: userId,
      isEmailVerified: false,
    },
    {
      $set: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationTokenExpiresAt: expiresAt,
      },
    },
    {
      runValidators: true,
    },
  );

  return result.matchedCount === 1;
}

export async function clearVerificationToken(
  userId: string,
  tokenHash: string,
): Promise<boolean> {
  const result = await User.updateOne(
    {
      _id: userId,
      emailVerificationTokenHash: tokenHash,
      isEmailVerified: false,
    },
    // $unset removes the specified fields from the MongoDB document.
    {
      $unset: {
        emailVerificationTokenHash: 1,
        emailVerificationTokenExpiresAt: 1,
      },
    },
  );

  return result.matchedCount === 1;
}

export async function consumeVerificationToken(tokenHash: string) {
  const now = new Date();

  return User.findOneAndUpdate(
    {
      emailVerificationTokenHash: tokenHash,
      emailVerificationTokenExpiresAt: {
        $gt: now,
      },
      isEmailVerified: false,
    },
    {
      $set: {
        isEmailVerified: true,
      },
      $unset: {
        emailVerificationTokenHash: 1,
        emailVerificationTokenExpiresAt: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).select(
    "-passwordHash -emailVerificationTokenHash -emailVerificationTokenExpiresAt",
  );
}
