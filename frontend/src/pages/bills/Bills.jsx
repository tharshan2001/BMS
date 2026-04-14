import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, message, Segmented, Select } from 'antd';
import { Plus, Trash2 } from 'lucide-react';
import { useBillStore } from '../../store/billStore';

const PHOTO_TYPES = [
  { value: 'passport', label: 'Passport Photo' },
  { value: 'visa', label: 'Visa Photo' },
  { value: 'nic', label: 'NIC Photo' },
  { value: 'driving_license', label: 'Driving License' },
  { value: 'printing', label: 'Printing' },
  { value: 'enlargement', label: 'Enlargement' },
  { value: 'other', label: 'Other' },
];

export default function Bills() {
  const { bills, summary, loading, fetchBills, fetchSummary, createBill, deleteBill } = useBillStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [items, setItems] = useState([{ description: '', quantity: 1, amount: 0 }]);
  const [messageApi, contextHolder] = message.useMessage();
  const [category, setCategory] = useState('product');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchBills(filterCategory !== 'all' ? { category: filterCategory } : {});
    fetchSummary(filterCategory !== 'all' ? { category: filterCategory } : {});
  }, [filterCategory]);

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, amount: 0 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'amount') {
      newItems[index].total = newItems[index].quantity * newItems[index].amount;
    }
    setItems(newItems);
  };

  const handleSubmit = async (values) => {
    try {
      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.amount), 0);
      
      await createBill({
        clientName: values.clientName,
        clientPhone: values.clientPhone,
        items: items.map(i => ({ ...i, total: i.quantity * i.amount })),
        advance: values.advance || 0,
        category,
      });
      
      messageApi.success('Bill created successfully');
      setIsModalOpen(false);
      form.resetFields();
      setItems([{ description: '', quantity: 1, amount: 0 }]);
      setCategory('product');
      fetchBills(filterCategory !== 'all' ? { category: filterCategory } : {});
      fetchSummary(filterCategory !== 'all' ? { category: filterCategory } : {});
    } catch (err) {
      const errorMsg = err?.response?.data?.message || 'Failed to create bill';
      messageApi.error(errorMsg);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBill(id);
      messageApi.success('Bill deleted');
      fetchBills(filterCategory !== 'all' ? { category: filterCategory } : {});
      fetchSummary(filterCategory !== 'all' ? { category: filterCategory } : {});
    } catch (err) {
      messageApi.error('Failed to delete bill');
    }
  };

  const columns = [
    { title: 'Bill #', dataIndex: 'billNumber', key: 'billNumber', width: 140 },
    { 
      title: 'Category', 
      dataIndex: 'category', 
      key: 'category',
      width: 100,
      render: (cat) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          cat === 'photo' ? 'bg-[#E7F3FF] text-[#0A66C2]' : 'bg-[#E7F3FF] text-[#0A66C2]'
        }`}>
          {cat}
        </span>
      )
    },
    { title: 'Client', dataIndex: 'clientName', key: 'clientName' },
    { title: 'Phone', dataIndex: 'clientPhone', key: 'clientPhone' },
    { 
      title: 'Amount', 
      dataIndex: 'totalAmount', 
      key: 'totalAmount',
      render: (val) => `Rs. ${val.toLocaleString()}`
    },
    { 
      title: 'Balance', 
      dataIndex: 'balance', 
      key: 'balance',
      render: (val) => `Rs. ${val.toLocaleString()}`
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 'paid' ? 'bg-[#057642]/10 text-[#057642]' :
          status === 'partial' ? 'bg-[#9E5000]/10 text-[#9E5000]' :
          'bg-[#CC101F]/10 text-[#CC101F]'
        }`}>
          {status}
        </span>
      )
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <button
          onClick={() => handleDelete(record._id)}
          className="text-[#666666] hover:text-[#CC101F]"
        >
          <Trash2 size={16} />
        </button>
      )
    },
  ];

  return (
    <div>
      {contextHolder}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[#191919]">Bills</h1>
          <p className="text-[#666666]">Manage your bills and invoices</p>
        </div>
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0A66C2]"
        >
          New Bill
        </Button>
      </div>

      <div className="mb-4">
        <Segmented
          options={[
            { label: 'All', value: 'all' },
            { label: 'Product', value: 'product' },
            { label: 'Photo', value: 'photo' },
          ]}
          value={filterCategory}
          onChange={setFilterCategory}
        />
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-[#E0DFDC]">
            <p className="text-sm text-[#666666]">Total Bills</p>
            <p className="text-2xl font-semibold text-[#191919]">{summary.totalBills || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#E0DFDC]">
            <p className="text-sm text-[#666666]">Total Amount</p>
            <p className="text-2xl font-semibold text-[#191919]">Rs. {(summary.totalAmount || 0).toLocaleString()}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#E0DFDC]">
            <p className="text-sm text-[#666666]">Collected</p>
            <p className="text-2xl font-semibold text-[#057642]">Rs. {(summary.totalCollected || 0).toLocaleString()}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#E0DFDC]">
            <p className="text-sm text-[#666666]">Balance</p>
            <p className="text-2xl font-semibold text-[#9E5000]">Rs. {(summary.totalBalance || 0).toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-[#E0DFDC]">
        <Table
          columns={columns}
          dataSource={bills}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title="Create New Bill"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item 
              name="clientPhone" 
              label="Phone" 
              rules={[{ required: true, message: 'Please enter phone number' }]}
            >
              <Input placeholder="+94 XX XXX XXXX" />
            </Form.Item>
            <Form.Item 
              name="clientName" 
              label="Client Name" 
              rules={[{ required: true, message: 'Please enter client name' }]}
            >
              <Input placeholder="Client name" />
            </Form.Item>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-[#191919] mb-2">Items</label>
            {items.map((item, index) => (
              <div key={index} className="flex gap-2 mb-2 items-end">
                {category === 'photo' ? (
                  <Select
                    placeholder="Select type"
                    value={item.description || undefined}
                    onChange={(val) => handleItemChange(index, 'description', val)}
                    options={PHOTO_TYPES}
                    className="flex-1"
                  />
                ) : (
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    className="flex-1"
                  />
                )}
                <InputNumber
                  placeholder="Qty"
                  min={1}
                  value={item.quantity}
                  onChange={(val) => handleItemChange(index, 'quantity', val || 1)}
                  style={{ width: 70 }}
                />
                <InputNumber
                  placeholder="Amount"
                  min={0}
                  value={item.amount}
                  onChange={(val) => handleItemChange(index, 'amount', val || 0)}
                  style={{ width: 100 }}
                />
                <span className="w-24 text-right">
                  Rs. {((item.quantity || 0) * (item.amount || 0)).toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="text-red-500 p-2"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            <Button type="dashed" onClick={handleAddItem} icon={<Plus size={14} />}>
              Add Item
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="advance" label="Advance Payment">
              <InputNumber
                placeholder="0"
                style={{ width: '100%' }}
                formatter={(value) => `Rs. ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/Rs.\s?|(,*)/g, '')}
              />
            </Form.Item>
            <div className="flex items-end">
              <div className="flex gap-2 items-center">
                <span className="text-sm text-[#191919]">Type:</span>
                <Segmented
                  size="small"
                  options={[
                    { label: 'Product', value: 'product' },
                    { label: 'Photo', value: 'photo' },
                  ]}
                  value={category}
                  onChange={setCategory}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              Create Bill
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
