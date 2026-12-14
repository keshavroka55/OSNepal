import prisma from "../../prisma.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendPasswordResetEmail } from "../../templates/emails/passwordReset.email.js";
import { publishUserRegisteredEvent } from "../../events/userRegistered.js";
import { generateUniqueUsername } from "../../utils/username.util.js";
import { generateToken } from "../../utils/generateToken.js";
import { AppError } from "../../utils/AppError.js";
import { logger } from "../../config/logger.js";



export const registerUser = async ({ name, email, password, role }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already registered");

  if (!name || !email || !password) {
    throw new Error("All fields are required");
  }


  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(password, salt);

  // generate a unique username derived from name or email
  const base = name || email.split("@")[0];
  const username = await generateUniqueUsername(base);

  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: role, emailVerified: false, username },
  });


  // welcome email event triggered. 
  console.log("[register] user created, publishing event for:", user.email);
  const published = publishUserRegisteredEvent(user);
  console.log("[register] publish result:", published);

  console.log("Registration is successful!");
  console.log("Registered User:", { id: user.id, name: user.name, email: user.email, role: user.role })

  return user;
};


export const loginUser = async ({ email, password }) => {
  logger.info({ userId: user.id, event: "user_registered" });
  const FIND_TIMEOUT = 7000;
  // wrap prisma call to help diagnose slow DB connections
  const user = await Promise.race([
    prisma.user.findUnique({ where: { email } }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('prisma_find_timeout')), FIND_TIMEOUT)),
  ]);
  console.info('authService.loginUser: prisma.findUnique returned');
  if (!user) throw new AppError("Invalid credentials", 401);
  // Check if user signed up with Google
  if (!user.password) {
    throw new Error("Please sign in with Google");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid credentials");

  // generate JWT
  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  return { user, token };
};



export const requestPasswordReset = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal if email exists
    return { message: "If email exists, reset link has been sent" };
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetExpiry = new Date(Date.now() + 3600000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: resetToken,
      passwordResetExpiry: resetExpiry,
    },
  });

  await sendPasswordResetEmail(email, resetToken);
  return { message: "If email exists, reset link has been sent" };
};

export const resetPassword = async (token, newPassword) => {
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: token,
      passwordResetExpiry: { gte: new Date() },
    },
  });

  if (!user) throw new Error("Invalid or expired reset token");

  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(newPassword, salt);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashed,
      passwordResetToken: null,
      passwordResetExpiry: null,
    },
  });

  return { message: "Password reset successful" };
};