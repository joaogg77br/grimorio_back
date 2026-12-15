import { Response, Request, NextFunction } from "express"
import jwt from "jsonwebtoken";
import { prisma } from "../prisma.ts";
const segredoJWT = process.env.JWT_SECRET;

function jwtValidate(req: Request, res: Response, next: NextFunction): void {
  const tokenJwt = req.body?.tokenJwt;
  if (!tokenJwt || !segredoJWT) {
    res.status(401).json({ Error: "Token ausente ou inválido; faça login novamente" });
    return;
  }

  try {
    const decoded = jwt.verify(tokenJwt, segredoJWT);
    if (typeof decoded === "string" || typeof decoded.id !== "number" || typeof decoded.email !== "string") {
      res.status(401).json({ Error: "Token inválido; faça login novamente" });
      return;
    }
    res.locals.authEmail = decoded.email;
    res.locals.id = decoded.id;
    return next();
  } catch {
    res.status(401).json({ Error: "Token expirado ou inválido; faça login novamente" });
  }
}

export default jwtValidate;
