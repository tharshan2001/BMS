import { useEffect, useState } from 'react';
import { Table, Card, Row, Col, Tag, Segmented } from 'antd';
import { useLedgerStore } from '../../store/ledgerStore';

export default function Ledger() {
  const { entries, summary, loading, fetchEntries, fetchSummary } = useLedgerStore();
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const params = filterType !== 'all' ? { type: filterType } : {};
    fetchEntries(params);
    fetchSummary();
  }, [filterType]);

  const getTypeColor = (type) => {
    return type === 'income' ? 'green' : 'red';
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 150,
      render: (cat) => (
        <Tag color="blue">{cat}</Tag>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => (
        <Tag color={getTypeColor(type)}>{type.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      render: (amount, record) => (
        <span className={record.type === 'income' ? 'text-green-600' : 'text-red-600'}>
          {record.type === 'income' ? '+' : '-'}Rs. {amount.toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#191919] mb-1">Ledger</h1>
        <p className="text-[#666666]">Track income and expenses</p>
      </div>

      <div className="mb-4">
        <Segmented
          options={[
            { label: 'All', value: 'all' },
            { label: 'Income', value: 'income' },
            { label: 'Expense', value: 'expense' },
          ]}
          value={filterType}
          onChange={setFilterType}
        />
      </div>

      {summary && (
        <Row gutter={16} className="mb-6">
          <Col span={8}>
            <Card>
              <p className="text-sm text-[#666666]">Total Income</p>
              <p className="text-2xl font-semibold text-green-600">
                Rs. {(summary.totalIncome || 0).toLocaleString()}
              </p>
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <p className="text-sm text-[#666666]">Total Expenses</p>
              <p className="text-2xl font-semibold text-red-600">
                Rs. {(summary.totalExpense || 0).toLocaleString()}
              </p>
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <p className="text-sm text-[#666666]">Net Balance</p>
              <p className={`text-2xl font-semibold ${summary.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                Rs. {(summary.netBalance || 0).toLocaleString()}
              </p>
            </Card>
          </Col>
        </Row>
      )}

      <Card>
        <Table
          columns={columns}
          dataSource={entries}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
}