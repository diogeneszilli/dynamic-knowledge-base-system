import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { config } from "../config";

/**
 * Token payload interface
 */
export interface TokenPayload {
  userId: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Token class for handling JWT token generation and verification
 */
export class Token {
  private static instance: Token;

  private constructor() {}

  static getInstance(): Token {
      if (!Token.instance) {
      Token.instance = new Token();
    }
    return Token.instance;
  }
  /**
   * Generates a JWT token from user data
   */
  generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, config.jwtSecret as Secret, {
      expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
    });
  }

  /**
   * Verifies and decodes a JWT token
   */
  verifyToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, config.jwtSecret as string) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  /**
   * Extracts token from Authorization header
   */
  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) {
      return null;
    }

    // Support both "Bearer <token>" and just "<token>"
    if (authHeader.startsWith("Bearer ")) {
      return authHeader.substring(7);
    }

    return authHeader;
  }
}

