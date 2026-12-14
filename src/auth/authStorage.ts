import { Amplify } from "aws-amplify";
import awsExports from "../aws-exports";
import { defaultStorage, sessionStorage } from "aws-amplify/utils";

export const configureAuthStorage = (remember: boolean) => {
  Amplify.configure({
    ...awsExports,

    // ✅ Correct way in v6
    storage: remember ? defaultStorage : sessionStorage,
  });
};