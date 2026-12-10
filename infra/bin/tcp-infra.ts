import * as cdk from "aws-cdk-lib";
import { OpsAlertsStack } from "../lib/ops-alerts-stack.ts";

const app = new cdk.App();

// Account and region come from the active AWS CLI profile (CDK_DEFAULT_*), so no
// account ID is ever committed. Region defaults to the profile's region.
const env: cdk.Environment = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? "us-east-2",
};

new OpsAlertsStack(app, "TcpOpsAlertsStack", {
  env,
  description:
    "Operations alerting: SNS alerts topic and Amplify Gen 3 Middleware CloudWatch alarm",
  appName: "thecloudpundit",
  environmentName: "production",
});
