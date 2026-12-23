import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

const recommended = firebaseRulesPlugin.configs['flat/recommended'];
const normalizedRecommended = Array.isArray(recommended) ? recommended : [recommended];

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*'],
  },
  ...normalizedRecommended,
];
