import { findElement } from "@common/utilities/dom/find-elements";
import { mount } from "svelte";
import Targets from "./Targets.svelte";

mount(Targets, { target: findElement("#app") });
