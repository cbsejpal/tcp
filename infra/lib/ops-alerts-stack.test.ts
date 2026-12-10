import { describe, it } from "node:test";
import * as cdk from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { OpsAlertsStack } from "./ops-alerts-stack.ts";

function synth(props: Partial<ConstructorParameters<typeof OpsAlertsStack>[2]> = {}) {
  const app = new cdk.App();
  const stack = new OpsAlertsStack(app, "TestOpsAlertsStack", {
    appName: "thecloudpundit",
    environmentName: "production",
    ...props,
  });
  return Template.fromStack(stack);
}

describe("OpsAlertsStack", () => {
  it("creates an SSL-enforced SNS topic", () => {
    const template = synth();
    template.resourceCountIs("AWS::SNS::Topic", 1);
    template.hasResourceProperties("AWS::SNS::Topic", {
      TopicName: "thecloudpundit-ops-alerts",
    });
    // enforceSSL adds a TopicPolicy that denies non-TLS publishers.
    template.hasResourceProperties("AWS::SNS::TopicPolicy", {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Effect: "Deny",
            Condition: { Bool: { "aws:SecureTransport": "false" } },
          }),
        ]),
      },
    });
  });

  it("alarms on Middleware ComputeDuration and notifies the topic", () => {
    const template = synth();
    template.resourceCountIs("AWS::CloudWatch::Alarm", 1);
    template.hasResourceProperties("AWS::CloudWatch::Alarm", {
      AlarmName: "thecloudpundit-prod-keystatic-middleware-duration",
      Namespace: "AWS/AmplifyGen3",
      MetricName: "ComputeDuration",
      Dimensions: Match.arrayEquals([
        { Name: "AppName", Value: "thecloudpundit" },
        { Name: "ComputeType", Value: "Middleware" },
        { Name: "EnvironmentName", Value: "production" },
      ]),
      Statistic: "Sum",
      Period: 900,
      EvaluationPeriods: 1,
      Threshold: 600000,
      ComparisonOperator: "GreaterThanThreshold",
      TreatMissingData: "notBreaching",
      AlarmActions: [{ Ref: Match.stringLikeRegexp("^OpsAlertsTopic") }],
    });
    template.hasOutput("OpsAlertsTopicArn", {
      Value: { Ref: Match.stringLikeRegexp("^OpsAlertsTopic") },
    });
  });

  it("honors a custom threshold and period", () => {
    const template = synth({
      middlewareDurationThresholdMs: 120_000,
      evaluationPeriodMinutes: 5,
    });
    template.hasResourceProperties("AWS::CloudWatch::Alarm", {
      Threshold: 120000,
      Period: 300,
    });
  });
});
