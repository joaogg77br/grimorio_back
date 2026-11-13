import express, { type Request, type Response } from "express";
import { prisma } from "../prisma.ts";
import crypto from "crypto";
import VerifyLogin from "../middlewares/verifyLogin.ts";
import verifyOrigem from "../middlewares/verifyOrigem.ts";
import verifyMestreDaCampanha from "../middlewares/verifyMestreDaCampanha.ts";
import verifyMembroCampanha from "../middlewares/verifyMembroDaCampanha.ts";
import { success } from "zod";
import { id } from "zod/locales";
const Router = express.Router();

//Campanhas
Router.post("/campanha/create/", async (req: Request, res: Response) => {
  const { nomeCampanha, playerMasterId } = req.body;
  const chaveLink = crypto.randomUUID();
  try {
    let findPlayer = await prisma.user.findUnique({
      where: {
        id: playerMasterId,
      },
    });
    console.log(findPlayer);
    if (findPlayer) {
      const campanha = await prisma.campanha.create({
        data: {
          nomeCampanha,
          chaveLink,
          playerMestreId: Number(playerMasterId),
          players: { connect: { id: playerMasterId } },
        },
      });
      console.log(campanha);
      return res
        .status(200)
        .json({ Sucess: "Sucesso ao criar campanha", campanha });
    } else
      return res.status(400).json({
        ErroMessage: "Erro ao achar usuario mestre,tente novamente mais tarde",
      });
  } catch (err) {
    return res.status(400).json({
      Erro: err,
      ErroMessage: "Erro ao criar campanha,tente novamente mais tarde",
    });
  }
});

Router.get("/campanha/:campanhaId", async (req: Request, res: Response) => {
  const { campanhaId } = req.params;
  try {
    const campanhaFind = await prisma.campanha.findUnique({
      where: { id: Number(campanhaId) }
    })
    return res.status(200).json({ message: "Campanha encontrada com sucesso", campanhaFind })

  } catch (err) {
    console.log(err)
    res.status(400).json({ Error: err, ErrorMessage: "Erro ao procurar campanha tente novamente mais tarde." })
  }
})

Router.get(
  "/campanha/listMestre/:playerMestreId",
  async (req: Request, res: Response) => {
    const { playerMestreId } = req.params;
    try {
      const campanhas = await prisma.campanha.findMany({
        where: {
          playerMestreId: Number(playerMestreId),
        },
      });
      console.log(campanhas);
      return res
        .status(200)
        .json({ Sucess: "Sucesso ao listar campanhas", campanhas });
    } catch (err) {
      console.log(err);
      return res
        .status(400)
        .json({ Erro: err, ErroMessage: "Erro ao listar as campanhas" });
    }
  },
);

Router.get("/campanha/list/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const campanhas = await prisma.user.findMany({
      where: { id: Number(id) },
      select: { campanhas: true },
    });
    console.log(campanhas);
    return res
      .status(200)
      .json({ Sucess: "Sucesso ao listar campanhas", campanhas });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ Erro: err, ErroMessage: "Erro ao listar as campanhas" });
  }
});

Router.delete("/campanha/delete/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const campanhaDeletada = await prisma.campanha.delete({
      where: {
        id: Number(id),
      },
    });
    return res
      .status(200)
      .json({ Sucesso: "Deletado com sucesso", campanhaDeletada });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ Erro: err, ErroMessage: "Erro ao deletar campanha" });
  }
});

Router.post(
  "/campanha/find/:chaveLink",
  async (req: Request, res: Response) => {
    const { chaveLink } = req.params;
    const { userId } = req.body;
    const chave = `${chaveLink}`;
    try {
      const campanhaFinded = await prisma.campanha.findFirst({
        where: {
          chaveLink: chave,
        },
      });

      if (!campanhaFinded)
        return res.status(400).json({
          ErroMessage:
            "Erro campanha nao encontrada, tente novamente mais tarde.",
        });

      const campanha = await prisma.campanha.update({
        where: { id: campanhaFinded.id },
        data: { players: { connect: { id: userId } } },
      });

      console.log(campanha);
      return res
        .status(200)
        .json({ Sucesso: "Inscrito na campanha com sucesso", campanhaFinded });
    } catch (err) {
      console.log(err);
      return res.status(400).json({ Erro: err, ErroMessage: "Erro " });
    }
  },
);

Router.get(
  "/campanha/list/players/:campanhaId",
  async (req: Request, res: Response) => {
    const { campanhaId } = req.params;

    try {
      const players = await prisma.campanha.findMany({
        where: { id: Number(campanhaId) },
        select: { players: true, id: true },
      });
      return res.status(200).json({ Sucess: "Listado com sucesso", players });
    } catch (err) {
      return res.status(400).json({ Erro: err });
    }
  },
);

Router.delete(
  "/campanha/mestre/remove/:playerId/:campanhaId",
  verifyMestreDaCampanha,
  async (req: Request, res: Response) => {
    const { playerId, campanhaId } = req.params;
    try {
      const players = await prisma.campanha.update({
        where: { id: Number(campanhaId) },
        data: {
          players: { disconnect: { id: Number(playerId) } },
        },
      });
      return res.status(200).json({ Sucess: "Removido com sucesso", players });
    } catch (err) {
      console.log("err", err);
      return res.status(400).json({ Erro: err });
    }
  },
);

Router.delete(
  "/campanha/remove/:playerId/:campanhaId",
  VerifyLogin,
  verifyMembroCampanha,
  async (req: Request, res: Response) => {
    const { playerId, campanhaId } = req.params;
    try {
      const players = await prisma.campanha.update({
        where: { id: Number(campanhaId) },
        data: {
          players: { disconnect: { id: Number(playerId) } },
        },
      });
      return res.status(200).json({ Sucess: "Removido com sucesso", players });
    } catch (err) {
      console.log(err);
      return res.status(400).json({ Erro: err });
    }
  },
);

Router.get(
  "/campanha/mestre/list/fichas/:campanhaId",
  async (req: Request, res: Response) => {
    const { campanhaId } = req.params;
    try {
      const fichas = await prisma.campanha.findFirst({
        where: { id: Number(campanhaId) },
        select: { fichasTormenta: true },
      });

      return res.status(200).json({ Sucess: "Listadas com sucesso", fichas });
    } catch (err) {
      return res.status(400).json({ Erro: err });
    }
  },
);

Router.post(
  "/ficha/add/:campanhaId/:fichaId",
  async (req: Request, res: Response) => {
    const { campanhaId, fichaId } = req.params;
    try {
      const campanhaEncontrada = await prisma.campanha.findFirst({
        where: {
          fichasTormenta: {
            some: { id: Number(fichaId) },
          },
        },
      });

      if (campanhaEncontrada) {
        res.status(400).json({ Error: "Esta ficha ja esta em uma campanha" });
      }

      const campanhaFicha = await prisma.fichaTormenta20.update({
        where: { id: Number(fichaId) },
        data: {
          campanha: { connect: { id: Number(campanhaId) } },
        },
      });
      res
        .status(200)
        .json({ Sucess: "Ficha adicionada com sucess", campanhaFicha });
    } catch (err) {
      console.log(err);
      res
        .status(400)
        .json({ Err: err, ErroMessage: "Erro ao adicionar ficha" });
    }
  },
);

Router.get("/ficha/exists/:fichaId", async (req: Request, res: Response) => {
  const { fichaId } = req.params;
  try {
    const ficha = await prisma.fichaTormenta20.findUnique({
      where: { id: Number(fichaId) },
      select: { id: true },
    });

    if (ficha)
      res
        .status(200)
        .json({ success: true, message: "Ficha econtrada com sucesso." });
    else
      res.status(404).json({
        ErrorMessage: "Ficha nao encontrada, tente novamente mais tarde.",
        ficha,
      });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      Err: err,
      ErrorMessage: "Erro ao tentar encontra ficha, tente novamente mais tarde",
    });
  }
});

Router.delete(
  "/ficha/remove/:campanhaId/:fichaId",
  async (req: Request, res: Response) => {
    const { campanhaId, fichaId } = req.params;
    try {
      const campanhaFicha = await prisma.campanha.update({
        where: { id: Number(campanhaId) },
        data: { fichasTormenta: { disconnect: { id: Number(fichaId) } } },
      });
      console.log(campanhaFicha);
      res
        .status(200)
        .json({ Sucess: "Ficha removida com sucess", campanhaFicha });
    } catch (err) {
      console.log(err);
      res.status(400).json({ Err: err, ErroMessage: "Erro ao remover ficha" });
    }
  },
);

export default Router;
