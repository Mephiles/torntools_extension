import { findElement } from "@common/utilities/dom/find-elements.ts";
import { mount } from "svelte";
import Options from "./Options.svelte";

mount(Options, { target: findElement("#app") });
