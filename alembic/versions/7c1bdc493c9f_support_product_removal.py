"""support product removal

Revision ID: 7c1bdc493c9f
Revises: 9f5755359b82
Create Date: 2026-12-03 22:48:06.886132

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "7c1bdc493c9f"
down_revision: Union[str, Sequence[str], None] = "9f5755359b82"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "products",
        sa.Column(
            "is_deleted",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )
    op.alter_column("products", "is_deleted", server_default=None)


def downgrade() -> None:
    op.drop_column("products", "is_deleted")
