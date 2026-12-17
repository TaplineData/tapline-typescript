/**
 * Print a declaration entry point's public API as JSON: one key per exported name, class
 * member and type field, with its printed type. `make api-diff` compares two of these.
 *
 *   tsx scripts/api-surface.ts dist/index.d.ts > surface.json
 */
import ts from 'typescript';

type Surface = Record<string, string>;

const PRINT_FLAGS = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

function listSurface(entry: string): Surface {
  const program = ts.createProgram([entry], { strict: true, skipLibCheck: true, noEmit: true });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  if (!source) throw new Error(`cannot read ${entry}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  if (!moduleSymbol) throw new Error(`${entry} exports nothing`);
  const surface: Surface = {};
  const seen = new Set<ts.Symbol>();

  const printType = (type: ts.Type, at: ts.Node): string => checker.typeToString(type, at, PRINT_FLAGS);

  const addMembers = (key: string, type: ts.Type, at: ts.Node): void => {
    for (const property of checker.getPropertiesOfType(type)) {
      if (property.getName().startsWith('#')) continue;
      const declaration = property.valueDeclaration ?? property.declarations?.[0];
      const modifiers = declaration && ts.canHaveModifiers(declaration) ? ts.getModifiers(declaration) : undefined;
      if (modifiers?.some((m) => m.kind === ts.SyntaxKind.PrivateKeyword || m.kind === ts.SyntaxKind.ProtectedKeyword)) continue;
      const optional = property.flags & ts.SymbolFlags.Optional ? '?' : '';
      surface[`${key}.${property.getName()}${optional}`] = printType(checker.getTypeOfSymbolAtLocation(property, at), at);
    }
  };

  const addSymbol = (key: string, exported: ts.Symbol): void => {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declaration = symbol.declarations?.[0];
    if (!declaration) return;
    if (symbol.flags & (ts.SymbolFlags.ValueModule | ts.SymbolFlags.NamespaceModule)) {
      if (seen.has(symbol)) return;
      seen.add(symbol);
      surface[key] = 'namespace';
      for (const inner of checker.getExportsOfModule(symbol)) addSymbol(`${key}.${inner.getName()}`, inner);
      return;
    }
    if (symbol.flags & ts.SymbolFlags.Class) {
      const constructorType = checker.getTypeOfSymbolAtLocation(symbol, declaration);
      surface[key] = 'class';
      surface[`${key}.constructor`] = constructorType
        .getConstructSignatures()
        .map((signature) => checker.signatureToString(signature, declaration, PRINT_FLAGS))
        .join(' | ');
      addMembers(key, checker.getDeclaredTypeOfSymbol(symbol), declaration);
      return;
    }
    if (symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias)) {
      const type = checker.getDeclaredTypeOfSymbol(symbol);
      const isObject = type.flags & ts.TypeFlags.Object && !(type.flags & ts.TypeFlags.Union);
      if (isObject && ts.isInterfaceDeclaration(declaration)) {
        surface[key] = 'interface';
        addMembers(key, type, declaration);
      } else if (isObject && ts.isTypeAliasDeclaration(declaration) && ts.isTypeLiteralNode(declaration.type)) {
        surface[key] = 'type';
        addMembers(key, type, declaration);
      } else {
        surface[key] = `type = ${ts.isTypeAliasDeclaration(declaration) ? declaration.type.getText() : printType(type, declaration)}`;
      }
    }
    if (symbol.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable | ts.SymbolFlags.Enum)) {
      const valueKey = surface[key] === undefined ? key : `${key} (value)`;
      surface[valueKey] = printType(checker.getTypeOfSymbolAtLocation(symbol, declaration), declaration);
    }
  };

  for (const exported of checker.getExportsOfModule(moduleSymbol)) addSymbol(exported.getName(), exported);
  return surface;
}

const entry = process.argv[2];
if (!entry) {
  console.error('usage: tsx scripts/api-surface.ts <entry .d.ts>');
  process.exit(2);
}
const surface = listSurface(entry);
console.log(JSON.stringify(Object.fromEntries(Object.entries(surface).sort(([a], [b]) => a.localeCompare(b))), null, 1));
