# What's deployed

`Dev-Cafe.template.json` is the Dev-Cafe stack's template as Lesson 11 deployed it (made with `npx cdk synth`
at `lesson-12-done`). Lesson 13 compares changes with it, without an AWS account:

```sh
npx cdk diff --exclusively --template deployed/Dev-Cafe.template.json Dev/Cafe
```

With an AWS account, plain `npx cdk diff Dev/Cafe` compares with the real deployed stack instead.
