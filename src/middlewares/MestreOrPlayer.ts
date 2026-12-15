import { Response, Request, NextFunction } from "express"
import jwt from "jsonwebtoken";
const segredoJWT = process.env.JWT_SECRET;
import { prisma } from "../prisma.ts";

async function MestreOrPlayer(req: Request, res: Response, next: NextFunction): void {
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

    const mestre = await prisma.campanha.findFirst({
      where: {
        playerMestreId: decoded.id
      }
    })

    if (mestre) return next();
    else if (decoded.id === req.body.id) {
      return next();
    } else {
      res.status(401).json({ Error: "Token inválido; faça login novamente" })
      return
    }
  } catch {
    res.status(401).json({ Error: "Token expirado ou inválido; faça login novamente" });
    return;
  }
}

export default MestreOrPlayer;



