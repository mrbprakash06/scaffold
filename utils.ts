export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

export function pluralize(str: string): string {
  if (str.endsWith("y")) {
    return str.slice(0, -1) + "ies";
  }
  if (str.endsWith("s")) {
    return str + "es";
  }
  return str + "s";
}

export function toPascalCase(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function mapTypeToZod(
  type: string,
  isOptional: boolean,
  isNullable: boolean,
  coerce: boolean = false
) {
  let zodType: string;

  switch (type) {
    case "String":
      zodType = "z.string()";
      if (coerce) zodType += ".optional()"; // Basic strings optional in query
      break;
    case "Int":
      zodType = coerce ? "z.coerce.number().int()" : "z.number().int()";
      break;
    case "Float":
      zodType = coerce ? "z.coerce.number()" : "z.number()";
      break;
    case "Boolean":
      // Query booleans are tricky. 'true'/'false' strings.
      zodType = coerce
        ? "z.enum(['true', 'false']).transform(v => v === 'true')"
        : "z.boolean()";
      break;
    case "DateTime":
      zodType = "z.string().datetime()";
      break;
    case "Json":
      zodType = "z.any()";
      break;
    default:
      zodType = "z.any()";
  }

  if (!coerce && type === "String") {
    zodType += ".trim().min(1)";
  }

  if (isNullable) {
    zodType += ".nullable()";
  }
  if (isOptional) {
    zodType += ".optional()";
  }

  return zodType;
}
