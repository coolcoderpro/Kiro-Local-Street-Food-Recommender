import { UserInterface } from './user-interface.js';

async function main() {
  const ui = new UserInterface();
  await ui.start();
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
