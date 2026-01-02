#!/usr/bin/env node
import { program } from "commander";
import scaffold from "./scaffold";

program.argument("<model>", "model name")
.argument("<path>", "path to generate files")
;
program.parse();

scaffold(program.args[0]!, program.args[1]!);
