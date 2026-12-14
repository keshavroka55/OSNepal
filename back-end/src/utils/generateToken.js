import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

export const generateToken = ({ id, role }) => {
  return jwt.sign(
    { id, role },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRATION }
  );
};