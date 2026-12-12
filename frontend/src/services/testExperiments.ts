
import { getExperiments } from './experimentService';

async function testExperiments() {
  try {
    const experiments = await getExperiments();

    console.log('Experiments API successful!');
    console.table(experiments);
  } catch (error) {
    console.error('Experiments API failed:', error);
  }
}

testExperiments();
