"""create products table

Revision ID: 002_products
Revises: 001_users
Create Date: 2026-04-14

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '002_products'
down_revision: Union[str, None] = '001_users'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create products table"""
    op.create_table(
        'products',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('sku', sa.String(length=100), nullable=True),
        sa.Column('price', mysql.DECIMAL(precision=10, scale=2), nullable=False, server_default='0.00'),
        sa.Column('compare_at_price', mysql.DECIMAL(precision=10, scale=2), nullable=True),
        sa.Column('cost', mysql.DECIMAL(precision=10, scale=2), nullable=True),
        sa.Column('stock', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('low_stock_threshold', sa.Integer(), nullable=False, server_default='10'),
        sa.Column('status', sa.Enum('draft', 'active', 'archived', name='productstatus'), nullable=False, server_default='draft'),
        sa.Column('is_featured', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('created_by', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('deleted_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], name='fk_products_user', ondelete='RESTRICT', onupdate='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('sku', name='uniq_products_sku'),
        mysql_engine='InnoDB',
        mysql_charset='utf8mb4',
        mysql_collate='utf8mb4_unicode_ci',
        comment='Table storing product catalog information'
    )
    
    # Create indexes
    op.create_index('idx_products_name', 'products', ['name'], unique=False)
    op.create_index('idx_products_sku', 'products', ['sku'], unique=False)
    op.create_index('idx_products_status', 'products', ['status'], unique=False)
    op.create_index('idx_products_price', 'products', ['price'], unique=False)
    op.create_index('idx_products_stock', 'products', ['stock'], unique=False)
    op.create_index('idx_products_created_by', 'products', ['created_by'], unique=False)
    op.create_index('idx_products_created_at', 'products', ['created_at'], unique=False)
    op.create_index('idx_products_deleted_at', 'products', ['deleted_at'], unique=False)


def downgrade() -> None:
    """Drop products table"""
    op.drop_index('idx_products_deleted_at', table_name='products')
    op.drop_index('idx_products_created_at', table_name='products')
    op.drop_index('idx_products_created_by', table_name='products')
    op.drop_index('idx_products_stock', table_name='products')
    op.drop_index('idx_products_price', table_name='products')
    op.drop_index('idx_products_status', table_name='products')
    op.create_index('idx_products_sku', table_name='products')
    op.drop_index('idx_products_name', table_name='products')
    op.drop_table('products')
