#!/bin/bash
cat src/types.ts | sed '12d' > src/types_temp.ts
mv src/types_temp.ts src/types.ts
