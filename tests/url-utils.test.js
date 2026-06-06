import test from "node:test";
import assert from "node:assert/strict";
import {
  getRegistrableDomain,
  getSubdomainLabels,
  isIpAddressHostname,
  isSameSite,
  normalizeHostname
} from "../src/core/url-utils.js";

test("normalizes hostnames", () => {
  assert.equal(normalizeHostname("WWW.Example.COM."), "example.com");
});

test("gets a simple registrable domain", () => {
  assert.equal(getRegistrableDomain("login.example.com"), "example.com");
});

test("gets subdomain labels", () => {
  assert.deepEqual(getSubdomainLabels("a.b.c.example.com"), ["a", "b", "c"]);
});

test("compares same-site hostnames", () => {
  assert.equal(isSameSite("login.example.com", "www.example.com"), true);
  assert.equal(isSameSite("example.com", "example.net"), false);
});

test("detects ip address hostnames", () => {
  assert.equal(isIpAddressHostname("192.168.0.1"), true);
  assert.equal(isIpAddressHostname("example.com"), false);
});
