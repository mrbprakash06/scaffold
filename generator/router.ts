import { pascalCase, sentenceCase } from "change-case";

export function generateRouter(
  ModelName: string,
  modelName: string,
  modelNames: string
) {
  const PascalModelNames = pascalCase(modelNames);
  const content = `import { Router } from "express";
import validateBody from "../../../middleware/validate-body";
import validateQuery from "../../../middleware/validate-query";
import HttpResponse from "../../../shared/response";
import { paginationQuerySchema } from "../../../shared/schemas";
import { PaginationQuery } from "../../../shared/types";
import {
  create${ModelName}DtoSchema,
  get${PascalModelNames}QuerySchema,
  update${ModelName}DtoSchema,
} from "./schemas";
import {
  create${ModelName},
  delete${ModelName},
  get${ModelName},
  get${PascalModelNames},
  update${ModelName},
} from "./services";
import {
  Create${ModelName}Dto,
  Get${PascalModelNames}Query,
  Update${ModelName}Dto,
} from "./types";

const router = Router();

router.post(
  "/",
  validateBody(create${ModelName}DtoSchema),
  async (req, res, next) => {
    try {
      const dto = req.body as Create${ModelName}Dto;

      const ${modelName} = await create${ModelName}(dto);
      
      res.json(new HttpResponse(true, "${sentenceCase(
        ModelName
      )} created", ${modelName}));
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/",
  validateQuery(get${PascalModelNames}QuerySchema, paginationQuerySchema),
  async (req, res, next) => {
    try {
      const query = req.query as unknown as Get${PascalModelNames}Query & PaginationQuery;

      const result = await get${PascalModelNames}(query);

      res.json(new HttpResponse(true, "${sentenceCase(
        PascalModelNames
      )} fetched", result));
    } catch (error) {
      next(error);
    }
  },
);

router.get("/:${modelName}Id", async (req, res, next) => {
  try {
    const ${modelName}Id = req.params.${modelName}Id;

    const ${modelName} = await get${ModelName}(${modelName}Id);

    res.json(new HttpResponse(true, "${sentenceCase(
      ModelName
    )} fetched", ${modelName}));
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/:${modelName}Id",
  validateBody(update${ModelName}DtoSchema),
  async (req, res, next) => {
    try {
      const ${modelName}Id = req.params.${modelName}Id;
      const dto = req.body as Update${ModelName}Dto;

      const ${modelName} = await update${ModelName}(${modelName}Id, dto);

      res.json(new HttpResponse(true, "${sentenceCase(
        ModelName
      )} updated", ${modelName}));
    } catch (error) {
      next(error);
    }
  },
);

router.delete("/:${modelName}Id", async (req, res, next) => {
  try {
    const ${modelName}Id = req.params.${modelName}Id;

    await delete${ModelName}(${modelName}Id);

    res.json(new HttpResponse(true, "${sentenceCase(ModelName)} deleted"));
  } catch (error) {
    next(error);
  }
});

export default router;
`;

  return content;
}
