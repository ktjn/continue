import { describe, expect, it } from "vitest";

import { AzureApi } from "./Azure.js";

function makeApi(
  apiBase: string,
  env: {
    apiType?: "azure-openai" | "azure-foundry" | "azure";
    deployment?: string;
    apiVersion?: string;
  },
) {
  return new AzureApi({
    provider: "azure",
    apiKey: "test-key",
    model: "gpt-4o",
    apiBase,
    env,
  } as any);
}

describe("AzureApi._getAzureBaseURL", () => {
  it("builds a deployments URL and api-version query param for azure-openai", () => {
    const api = makeApi("https://foo.openai.azure.com", {
      apiType: "azure-openai",
      deployment: "my-deploy",
      apiVersion: "2024-05-01-preview",
    });

    const { baseURL, defaultQuery } = api._getAzureBaseURL(
      (api as any).azureConfig,
    );

    expect(baseURL).toBe(
      "https://foo.openai.azure.com/openai/deployments/my-deploy",
    );
    expect(defaultQuery).toEqual({ "api-version": "2024-05-01-preview" });
  });

  it("treats the legacy apiType 'azure' the same as 'azure-openai'", () => {
    const api = makeApi("https://foo.openai.azure.com", {
      apiType: "azure",
      deployment: "my-deploy",
      apiVersion: "2024-05-01-preview",
    });

    const { baseURL } = api._getAzureBaseURL((api as any).azureConfig);

    expect(baseURL).toBe(
      "https://foo.openai.azure.com/openai/deployments/my-deploy",
    );
  });

  it("throws when deployment is missing for azure-openai", () => {
    expect(() =>
      makeApi("https://foo.openai.azure.com", {
        apiType: "azure-openai",
        apiVersion: "2024-05-01-preview",
      }),
    ).toThrow(/env.deployment/);
  });

  it("throws when apiVersion is missing for azure-openai", () => {
    expect(() =>
      makeApi("https://foo.openai.azure.com", {
        apiType: "azure-openai",
        deployment: "my-deploy",
      }),
    ).toThrow(/env.apiVersion/);
  });

  it("leaves the URL untouched for azure-foundry (no deployments path, no api-version)", () => {
    const api = makeApi("https://foo.services.ai.azure.com/models", {
      apiType: "azure-foundry",
    });

    const { baseURL, defaultQuery } = api._getAzureBaseURL(
      (api as any).azureConfig,
    );

    expect(baseURL).toBe("https://foo.services.ai.azure.com/models");
    expect(defaultQuery).toEqual({});
  });

  it("strips a trailing slash from apiBase before appending the deployments path", () => {
    const api = makeApi("https://foo.openai.azure.com/", {
      apiType: "azure-openai",
      deployment: "my-deploy",
      apiVersion: "2024-05-01-preview",
    });

    const { baseURL } = api._getAzureBaseURL((api as any).azureConfig);

    expect(baseURL).toBe(
      "https://foo.openai.azure.com/openai/deployments/my-deploy",
    );
  });

  it("preserves existing apiBase query params alongside api-version", () => {
    const api = makeApi("https://foo.openai.azure.com?foo=bar", {
      apiType: "azure-openai",
      deployment: "my-deploy",
      apiVersion: "2024-05-01-preview",
    });

    const { defaultQuery } = api._getAzureBaseURL((api as any).azureConfig);

    expect(defaultQuery).toEqual({
      foo: "bar",
      "api-version": "2024-05-01-preview",
    });
  });
});
