import { noCase, pascalCase, sentenceCase } from "change-case";

export function generateServices(
  model: any,
  ModelName: string,
  modelName: string,
  modelNames: string
) {
  const PascalModelNames = pascalCase(modelNames);
  const dbModelName = modelName;

  // Unique check logic
  const uniqueFields = model.fields.filter(
    (f: any) => f.kind === "scalar" && f.isUnique && f.name !== "id"
  );
  let createCheck = "";
  if (uniqueFields.length > 0) {
    const checks = uniqueFields
      .map(
        (f: any) => `
  const existing${f.name} = await db.${dbModelName}.findFirst({
    where: { ${f.name}: dto.${f.name} },
  });
  if (existing${f.name}) {
    throw new HttpException("${ModelName} exists", 409);
  }
        `
      )
      .join("\n");
    createCheck = checks;
  }

  // Relation check logic
  const relationFields = model.fields.filter(
    (f: any) =>
      f.kind === "object" &&
      !f.isList &&
      f.relationFromFields &&
      f.relationFromFields.length > 0
  );

  let relationCheck = "";
  if (relationFields.length > 0) {
    const checks = relationFields
      .map((f: any) => {
        const fromField = f.relationFromFields[0];
        const targetModel = f.type;
        const targetModelGeneric =
          targetModel.charAt(0).toLowerCase() + targetModel.slice(1);

        if (!f.isRequired) {
          return `
      if(dto.${fromField}) {
        const ${targetModelGeneric} = await db.${targetModelGeneric}.findFirst({
          where: { id: dto.${fromField} },
        });
        if (!${targetModelGeneric}) {
          throw new HttpException("Invalid ${noCase(fromField)}", 400);
        }
      }
          `;
        } else {
          return `
      const ${targetModelGeneric} = await db.${targetModelGeneric}.findFirst({
        where: { id: dto.${fromField} },
      });
      if (!${targetModelGeneric}) {
        throw new HttpException("Invalid ${noCase(fromField)}", 400);
      }
          `;
        }
      })
      .join("\n");
    relationCheck = checks;
  }

  const allScalarFields = model.fields.filter(
    (f: any) => f.kind === "scalar" && !f.isList
  );
  const filterLogic = allScalarFields
    .map(
      (f: any) => `
    if(query.${f.name} !== undefined) {
      options.where = {
        ...options.where,
        ${f.name}: query.${f.name},
      }
    }
    `
    )
    .join("\n  ");

  // Explicit field assignment logic
  const scalarFields = model.fields.filter(
    (f: any) => f.kind === "scalar" && !f.isGenerated
  );

  const fieldAssignments = scalarFields
    .map((f: any) => `${f.name}: dto.${f.name},`)
    .join("\n      ");

  const content = `import db from "../../../db";
import HttpException from "../../../shared/exception";
import { PaginationQuery } from "../../../shared/types";
import Page from "../../../shared/page";
import { Prisma } from "../../../../generated/prisma";
import {
  Create${ModelName}Dto,
  Create${ModelName}ResponseDto,
  Get${ModelName}ResponseDto,
  Get${PascalModelNames}Query,
  Get${PascalModelNames}ResponseDto,
  Update${ModelName}Dto,
  Update${ModelName}ResponseDto,
} from "./types";

export async function create${ModelName}(
  dto: Create${ModelName}Dto,
): Promise<Create${ModelName}ResponseDto> {
  ${createCheck}
  ${relationCheck}
  const ${modelName} = await db.${dbModelName}.create({
    data: {
      ${fieldAssignments}
    },
  });

  return ${modelName};
}

export async function update${ModelName}(
  ${modelName}Id: string,
  dto: Update${ModelName}Dto,
): Promise<Update${ModelName}ResponseDto> {
  const ${modelName} = await db.${dbModelName}.findFirst({
    where: { id: ${modelName}Id },
  });

  if (!${modelName}) {
    throw new HttpException("${sentenceCase(ModelName)} not found", 404);
  }

  ${relationCheck}

  const updated${ModelName} = await db.${dbModelName}.update({
    where: { id: ${modelName}Id },
    data: {
      ${fieldAssignments}
    },
  });

  return updated${ModelName};
}

export async function get${PascalModelNames}(
  query: Get${PascalModelNames}Query & PaginationQuery,
): Promise<Page<Get${PascalModelNames}ResponseDto>> {
  const options: Prisma.${ModelName}FindManyArgs = {
    skip: query.limit * (query.page - 1),
    take: query.limit,
  };
  
  ${filterLogic}

  if (query.sortBy) {
    if (query.sortBy.startsWith("-")) {
      const field = query.sortBy.substring(1);
      options.orderBy = { [field]: "desc" };
    } else {
      options.orderBy = { [query.sortBy]: "asc" };
    }
  }

  const [data, total] = await db.$transaction([
    db.${dbModelName}.findMany(options),
    db.${dbModelName}.count({ where: options.where }),
  ]);

  return new Page(data, {
    page: query.page,
    limit: query.limit,
    total,
  });
}

export async function get${ModelName}(
  ${modelName}Id: string,
): Promise<Get${ModelName}ResponseDto> {
  const ${modelName} = await db.${dbModelName}.findFirst({
    where: { id: ${modelName}Id },
  });

  if (!${modelName}) {
    throw new HttpException("${sentenceCase(ModelName)} not found", 404);
  }

  return ${modelName};
}

export async function delete${ModelName}(${modelName}Id: string): Promise<void> {
  const ${modelName} = await db.${dbModelName}.findFirst({
    where: { id: ${modelName}Id },
  });

  if (!${modelName}) {
    return;
  }

  await db.${dbModelName}.delete({
    where: { id: ${modelName}Id },
  });
}
`;

  return content;
}
