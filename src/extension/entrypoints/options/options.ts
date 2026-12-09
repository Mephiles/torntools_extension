import { findElement } from "@common/utilities/dom/find-elements";
import { mount } from "svelte";
import Options from "./Options.svelte";

mount(Options, { target: findElement("#app") });
