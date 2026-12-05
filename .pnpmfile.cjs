// TypeScript 7 (the native compiler) does not ship the classic JS API that
// typescript-eslint imports. Give those tools
// Microsoft's TypeScript 6 API package instead, while the project itself is
// type-checked by TypeScript 7's `tsc`. Remove once they support TS 7.
const TS6 = 'npm:@typescript/typescript6@6.0.2';
const NEEDS_TS6 = /^(typescript-eslint|@typescript-eslint\/.+|ts-api-utils)$/;

function readPackage(pkg) {
  if (NEEDS_TS6.test(pkg.name) && pkg.peerDependencies?.typescript) {
    delete pkg.peerDependencies.typescript;
    if (pkg.peerDependenciesMeta) delete pkg.peerDependenciesMeta.typescript;
    pkg.dependencies = { ...pkg.dependencies, typescript: TS6 };
  }
  return pkg;
}

module.exports = { hooks: { readPackage } };
