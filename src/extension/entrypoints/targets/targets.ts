import { findElement } from "@common/utilities/dom/find-elements.ts";
import { mount } from "svelte";
import Targets from "./Targets.svelte";

mount(Targets, { target: findElement("#app") });
