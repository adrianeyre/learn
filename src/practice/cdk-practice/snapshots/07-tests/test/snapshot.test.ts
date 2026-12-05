import { Template } from 'aws-cdk-lib/assertions';
import { buildCafe } from './app';

// Snapshot tests compare the whole template with the copy saved in test/__snapshots__. Any change at all fails
// the test until you read the difference and accept it with: npm test -- -u
test('the café stack matches its snapshot', () => {
  expect(Template.fromStack(buildCafe().cafe).toJSON()).toMatchSnapshot();
});

test('the messaging stack matches its snapshot', () => {
  expect(Template.fromStack(buildCafe().messaging).toJSON()).toMatchSnapshot();
});
