import fs from 'node:fs';
const directory = new URL('../', import.meta.url);
export const journeys = await Promise.all(
  fs.readdirSync(directory).filter(name => name.endsWith('.test.mjs')).sort().map(async file => {
    const test = (await import(new URL(file, directory))).default;
    if (!test.name || !Number.isInteger(test.width) || typeof test.setup !== 'function'
        || !test.steps?.length || test.steps.some(step => !step.name || typeof step.run !== 'function')) {
      throw Error('Invalid test: ' + file);
    }
    return test;
  })
);
