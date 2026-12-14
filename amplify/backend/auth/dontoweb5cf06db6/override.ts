import { AmplifyAuthCognitoStackTemplate, AmplifyProjectInfo } from '@aws-amplify/cli-extensibility-helper';

/**
 * Auth overrides so a fresh environment works end to end without manual console steps:
 *  1. custom:userType attribute (sent by ClinicSignUp, DoctorSignUp, AdminRegistrationPage)
 *  2. Cognito groups Clinic, Doctor, Admin (used by RequireAuth in App.tsx)
 *  3. Post confirmation trigger -> addUserToGroup-<env> (puts the user in the group for their userType)
 *
 * The function ARN/Name come in as parameters because backend-config.json lists
 * function/addUserToGroup (Arn, Name) under this auth resource's dependsOn.
 */
export function override(resources: AmplifyAuthCognitoStackTemplate, amplifyProjectInfo: AmplifyProjectInfo) {
  // 1. custom:userType
  const existingSchema = (resources.userPool.schema as any[]) || [];
  resources.userPool.schema = [
    ...existingSchema,
    {
      name: 'userType',
      attributeDataType: 'String',
      mutable: true,
      stringAttributeConstraints: { minLength: '1', maxLength: '32' },
    },
  ];

  // 2. Groups
  for (const groupName of ['Clinic', 'Doctor', 'Admin']) {
    resources.addCfnResource(
      {
        type: 'AWS::Cognito::UserPoolGroup',
        properties: {
          GroupName: groupName,
          UserPoolId: { Ref: 'UserPool' },
        },
      },
      `UserPoolGroup${groupName}`,
    );
  }

  // 3. Post confirmation trigger -> addUserToGroup
  resources.addCfnParameter({ type: 'String' }, 'functionaddUserToGroupArn');
  resources.addCfnParameter({ type: 'String' }, 'functionaddUserToGroupName');

  resources.userPool.addPropertyOverride('LambdaConfig.PostConfirmation', { Ref: 'functionaddUserToGroupArn' });

  resources.addCfnResource(
    {
      type: 'AWS::Lambda::Permission',
      properties: {
        Action: 'lambda:InvokeFunction',
        FunctionName: { Ref: 'functionaddUserToGroupName' },
        Principal: 'cognito-idp.amazonaws.com',
        SourceArn: { 'Fn::GetAtt': ['UserPool', 'Arn'] },
      },
    },
    'UserPoolPostConfirmationLambdaInvokePermission',
  );
}
