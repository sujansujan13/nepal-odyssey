import { User } from "../models/user.model.js";

export async function savePasswordResetToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<boolean> {
  const result = await User.updateOne(
    { _id: userId, isEmailVerified: true },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetTokenExpiresAt: expiresAt,
      },
    },
    { runValidators: true },
  );
  return result.matchedCount === 1;
}

export async function clearResetPasswordToken(
  userId: string,
  tokenHash: string,
): Promise<void> {
  await User.updateOne(
    { _id: userId, passwordResetTokenHash: tokenHash },
    {
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetTokenExpiresAt: 1,
      },
    },
  );
}

export async function consumeResetTokenandSetPassword(
  tokenHash: string,
  newPasswordHash: string,
) {
  const now = new Date();

  const user = await User.findOneAndUpdate(
    {
      passwordResetTokenHash: tokenHash,
      passwordResetTokenExpiresAt: { $gt: now },
      isEmailVerified: true,
    },
    {
      $set: {
        passwordHash: newPasswordHash,
        passwordChangedAt: now,
      },
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetTokenExpiresAt: 1,
      },
    },
    {
      new: true, // returns the updated document
      runValidators: true,
    },
  ).select("_id"); // only retrieve the _id needed for session revocation
  return user;
}
