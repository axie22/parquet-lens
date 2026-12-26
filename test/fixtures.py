"""Regenerate the small, synthetic test files using PyArrow."""
from pathlib import Path

import pyarrow as pa
import pyarrow.parquet as pq

here = Path(__file__).parent
table = pa.table({
    "id": [2**60 + i for i in range(103)],
    "messages": [[{"role": "user", "content": f"Message {i}"}] for i in range(103)],
    "optional": [None] + [False] * 102,
    "bytes": [b"\x00\xff"] * 103,
})
pq.write_table(table, here / "nested.parquet", compression="zstd", row_group_size=52)
pq.write_table(table.slice(0, 0), here / "empty.parquet")
