import * as cdk from "aws-cdk-lib";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatchActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as sns from "aws-cdk-lib/aws-sns";
import { Construct } from "constructs";

export interface OpsAlertsStackProps extends cdk.StackProps {
  /** Amplify Gen 3 app name (the `name` in amplify.jsonc). */
  readonly appName: string;
  /** Amplify Gen 3 environment, e.g. "production". */
  readonly environmentName: string;
  readonly middlewareDurationThresholdMs?: number;
  readonly evaluationPeriodMinutes?: number;
}

// Warm Middleware time (ms) summed over one evaluation period. A single stray
// request keeps the container warm ~7 min (about 420,000 ms), so 10 minutes in a
// 15-minute window only trips on sustained traffic such as bot probing.
const DEFAULT_THRESHOLD_MS = 600_000;
const DEFAULT_PERIOD_MINUTES = 15;

export class OpsAlertsStack extends cdk.Stack {
  public readonly alertsTopic: sns.Topic;
  public readonly middlewareDurationAlarm: cloudwatch.Alarm;

  constructor(scope: Construct, id: string, props: OpsAlertsStackProps) {
    super(scope, id, props);

    const thresholdMs =
      props.middlewareDurationThresholdMs ?? DEFAULT_THRESHOLD_MS;
    const periodMinutes =
      props.evaluationPeriodMinutes ?? DEFAULT_PERIOD_MINUTES;

    // AWS-managed default encryption (no custom KMS key) keeps this topic free;
    // it only carries non-sensitive CloudWatch alarm state changes.
    this.alertsTopic = new sns.Topic(this, "OpsAlertsTopic", {
      topicName: `${props.appName}-ops-alerts`,
      displayName: "The Cloud Pundit Operations Alerts",
      enforceSSL: true,
    });

    const middlewareDurationMetric = new cloudwatch.Metric({
      namespace: "AWS/AmplifyGen3",
      metricName: "ComputeDuration",
      dimensionsMap: {
        AppName: props.appName,
        EnvironmentName: props.environmentName,
        ComputeType: "Middleware",
      },
      statistic: "Sum",
      period: cdk.Duration.minutes(periodMinutes),
    });

    this.middlewareDurationAlarm = new cloudwatch.Alarm(
      this,
      "KeystaticMiddlewareDurationAlarm",
      {
        alarmName: `${props.appName}-prod-keystatic-middleware-duration`,
        alarmDescription:
          "Amplify Gen 3 production Middleware ComputeDuration exceeded the threshold in one period. Likely bot traffic on /keystatic keeping Middleware warm.",
        metric: middlewareDurationMetric,
        threshold: thresholdMs,
        evaluationPeriods: 1,
        comparisonOperator:
          cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
        // No traffic means no datapoints, which is the healthy state.
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      },
    );

    this.middlewareDurationAlarm.addAlarmAction(
      new cloudwatchActions.SnsAction(this.alertsTopic),
    );

    new cdk.CfnOutput(this, "OpsAlertsTopicArn", {
      value: this.alertsTopic.topicArn,
      description:
        "SNS topic ARN for operations alerts. Subscribe an email address with the AWS CLI or Console.",
    });
  }
}
