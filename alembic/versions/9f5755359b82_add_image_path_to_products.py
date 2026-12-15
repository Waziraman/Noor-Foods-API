
"""add image_path to products

Revision ID: 9f5755359b82
Revises: 03d2d2e5fd4f
Create Date: 2026-12-01 16:36:08.080034
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "9f5755359b82"
down_revision: Union[str, Sequence[str], None] = "03d2d2e5fd4f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add image_path column to products table."""
    op.add_column(
        "products",
        sa.Column("image_path", sa.Text(), nullable=True),
    )


def downgrade() -> None:
    """Remove image_path column from products table."""
    op.drop_column("products", "image_path")
