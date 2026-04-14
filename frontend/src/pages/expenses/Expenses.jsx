import { useState } from 'react';
import { Button, Form, Input, Select, InputNumber, message, Card } from 'antd';
import { useLedgerStore } from '../../store/ledgerStore';

const { TextArea } = Input;

const categories = [
  { value: 'Utilities', label: 'Utilities' },
  { value: 'Rent', label: 'Rent' },
  { value: 'Salaries', label: 'Salaries' },
  { value: 'Supplies', label: 'Supplies' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Transportation', label: 'Transportation' },
  { value: 'Communications', label: 'Communications' },
  { value: 'Insurance', label: 'Insurance' },
  { value: 'Taxes', label: 'Taxes' },
  { value: 'Other', label: 'Other' },
];

export default function Expenses() {
  const [form] = Form.useForm();
  const { createExpense, loading } = useLedgerStore();
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (values) => {
    try {
      await createExpense(values);
      message.success('Expense recorded successfully');
      form.resetFields();
      setShowForm(false);
    } catch (error) {
      message.error(error.message || 'Failed to record expense');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#191919]">Expenses</h1>
        {!showForm && (
          <Button type="primary" onClick={() => setShowForm(true)}>
            Add Expense
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="mb-6">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ category: 'Other' }}
          >
            <Form.Item
              name="description"
              label="Description"
              rules={[{ required: true, message: 'Please enter description' }]}
            >
              <Input placeholder="e.g., Office supplies, Rent payment" />
            </Form.Item>

            <Form.Item
              name="category"
              label="Category"
              rules={[{ required: true, message: 'Please select category' }]}
            >
              <Select
                placeholder="Select category"
                options={categories}
              />
            </Form.Item>

            <Form.Item
              name="amount"
              label="Amount (Rs.)"
              rules={[{ required: true, message: 'Please enter amount' }]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                placeholder="Enter amount"
              />
            </Form.Item>

            <Form.Item name="notes" label="Notes (Optional)">
              <TextArea rows={3} placeholder="Additional details..." />
            </Form.Item>

            <Form.Item>
              <div className="flex gap-2">
                <Button type="primary" htmlType="submit" loading={loading}>
                  Submit
                </Button>
                <Button onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form.Item>
          </Form>
        </Card>
      )}

      {!showForm && (
        <Card>
          <p className="text-[#666666]">
            Click "Add Expense" to record a new expense entry.
          </p>
        </Card>
      )}
    </div>
  );
}