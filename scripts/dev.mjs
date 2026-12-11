/**
 * Modo desarrollo: recompila CSS y JS al guardar y sirve la web en http://localhost:5173
 * (Refresca el navegador para ver los cambios.)
 */
import { spawn } from 'node:child_process';
import * as esbuild from 'esbuild';

// Sin shell intermedio, para que al parar el servidor también se cierre Tailwind.
const tailwind = spawn(
  process.execPath,
  ['node_modules/@tailwindcss/cli/dist/index.mjs', '-i', 'src/styles/main.css', '-o', 'assets/css/styles.css', '--watch=always'],
  { stdio: 'inherit' },
);

const ctx = await esbuild.context({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  sourcemap: true,
  outfile: 'assets/js/main.js',
  logLevel: 'info',
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: '.', port: 5173 });
console.log(`\n  Web en marcha: http://localhost:${port}\n`);

const stop = () => {
  tailwind.kill();
  void ctx.dispose().then(() => process.exit(0));
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
process.on('exit', () => tailwind.kill());
