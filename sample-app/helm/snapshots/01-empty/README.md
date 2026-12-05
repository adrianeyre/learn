# cafe-gitops

How the Learn Café is deployed, kept in Git. Made in Learn's Helm & GitOps Course.

| Path                                  | What it holds                                                    |
| ------------------------------------- | ---------------------------------------------------------------- |
| `charts/learn-cafe/`                  | The café's Helm chart (Lessons 4 to 6)                           |
| `charts/learn-cafe/values-<env>.yaml` | Only what's different in each environment, `dev` and `prod`      |
| `apps/`                               | The Argo CD Applications that deploy each environment (Lesson 8) |

To change an environment, change its values file and open a pull request. Argo CD deploys whatever is on `main`.
