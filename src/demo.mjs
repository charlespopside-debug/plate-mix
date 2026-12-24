import {readFileSync} from 'node:fs'
import {solve} from './solve.mjs'
const jobs=JSON.parse(readFileSync(process.argv[2] ?? new URL('../fixtures/jobs.json',import.meta.url),'utf8'))
for (const job of jobs) console.log(JSON.stringify({name:job.name, plan:solve(job)}))
