import express from "express"
const Router = express.Router();
import { Request, Response, NextFunction } from "express"
import { prisma } from "../prisma.ts";
const segredoJWT = process.env.JWT_SECRET;
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import jwtValidate from "../middlewares/jwtValidate.ts";

//loginUser
Router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {

    const userLogin = await prisma.user.findUnique({
      where: { email },
    });

    if (!userLogin)
      return res.status(400).json({
        ErrorMessage: `Erro ao fazer login,nenhum usuário com esse email encontrado.`,
      });

    const result = await bcrypt.compare(password, userLogin.password);

    if (result) {
      const token = jwt.sign(
        { id: userLogin.id, email: userLogin.email },
        `${segredoJWT}`,
        {
          expiresIn: "100h",
        },
      );

      return res.status(200).json({
        message: "Sucesso, usuario fez login com sucesso",
        loginValid: true,
        userLogin,
        token,
      });
    }
    return res
      .status(400)
      .json({ ErrorMessage: `Erro ao fazer login,senha ou email incorreta` });
  } catch (err) {
    res.status(400).json({ Error: err, ErrorMessage: `Erro ao fazer login` });
  }
});


Router.post("/logged", jwtValidate, async (req: Request, res: Response) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  if (email !== res.locals.authEmail) {
    return res
      .status(401)
      .json({ ErrorMessage: "Tempo expirado, faça login novamente." });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, erro: "Usuário não encontrado" });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, erro: "Erro ao validar sessão" });
  }
});

export default Router;  
