import { expect, it } from "vitest";
import { imageUrls } from "../lib/server/image-urls";

it("prioritizes images, then backgrounds, social cards and icons within the limit", () => {
  const html = `<link rel="shortcut icon" href="icon.png">
    <meta property="og:image" content="card.png"><meta name="twitter:image" content="tweet.png">
    <div style="background-image: url('wall.png')">
    <img data-src="a&amp;b.png" srcset="small.png 1x, large.png 2x">
    <img src="small.png"><img data-original="last.png"></div>`;
  const expected = ["a&b.png", "small.png", "large.png", "last.png", "wall.png", "card.png", "tweet.png", "icon.png"];
  expect(imageUrls(html, 160)).toEqual(expected);
  expect(imageUrls(html, 3)).toEqual(expected.slice(0, 3));
});

it("finds a deeply nested image without exhausting the call stack", () => {
  expect(imageUrls("<div>".repeat(12000) + '<img src="deep.png">', 160)).toEqual(["deep.png"]);
});
