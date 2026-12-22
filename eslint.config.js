import antfu from "@antfu/eslint-config";

export default antfu({
  unocss: true,
  stylistic: {
    quotes: "double",
    semi: true,
  },
  rules: {
    "antfu/no-top-level-await": "off",
    "antfu/reasonable-newline": "off",
    "node/prefer-global/process": "off",
    "unocss/order": "warn",
  },
});
