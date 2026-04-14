import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Tag } from 'antd';
import { Plus, Trash2, Edit, Shield } from 'lucide-react';
import { useUserStore } from '../../store/userStore';

export default function Users() {
  const { users, loading, fetchUsers, createUser, updateUser, deleteUser } = useUserStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingUser) {
        await updateUser(editingUser._id, values);
        messageApi.success('User updated successfully');
      } else {
        await createUser(values);
        messageApi.success('User created successfully');
      }
      setIsModalOpen(false);
      form.resetFields();
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      const errorMsg = err?.response?.data?.message || 'Failed to save user';
      messageApi.error(errorMsg);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      messageApi.success('User deleted');
      fetchUsers();
    } catch (err) {
      messageApi.error(err?.response?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    { title: 'Username', dataIndex: 'username', key: 'username' },
    { title: 'Name', key: 'name', render: (_, record) => `${record.firstName || ''} ${record.secondName || ''}`.trim() || '-' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { 
      title: 'Role', 
      dataIndex: 'role', 
      key: 'role',
      render: (role) => (
        <Tag color={role === 'admin' ? 'blue' : 'default'} className="rounded-full">
          {role}
        </Tag>
      )
    },
    { 
      title: 'Status', 
      dataIndex: 'isActive', 
      key: 'isActive',
      render: (active) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          active ? 'bg-[#057642]/10 text-[#057642]' : 'bg-[#CC101F]/10 text-[#CC101F]'
        }`}>
          {active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <div className="flex gap-2">
          <button onClick={() => handleEdit(record)} className="text-[#666666] hover:text-[#0A66C2]">
            <Edit size={16} />
          </button>
          <button onClick={() => handleDelete(record._id)} className="text-[#666666] hover:text-[#CC101F]">
            <Trash2 size={16} />
          </button>
        </div>
      )
    },
  ];

  return (
    <div>
      {contextHolder}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[#191919]">Users</h1>
          <p className="text-[#666666]">Manage system users and roles</p>
        </div>
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => { setEditingUser(null); form.resetFields(); setIsModalOpen(true); }}
          className="bg-[#0A66C2]"
        >
          Add User
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-[#E0DFDC]">
        <Table
          columns={columns}
          dataSource={users}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editingUser ? 'Edit User' : 'Add User'}
        open={isModalOpen}
        onCancel={() => { setIsModalOpen(false); setEditingUser(null); form.resetFields(); }}
        footer={null}
        width={450}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ role: 'cashier', isActive: true }}>
          <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Please enter username' }]}>
            <Input placeholder="Username" disabled={!!editingUser} />
          </Form.Item>
          
          {!editingUser && (
            <Form.Item name="password" label="Password" rules={[{ required: !editingUser, message: 'Please enter password' }]}>
              <Input.Password placeholder="Password" />
            </Form.Item>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="firstName" label="First Name">
              <Input placeholder="First Name" />
            </Form.Item>
            <Form.Item name="secondName" label="Last Name">
              <Input placeholder="Last Name" />
            </Form.Item>
          </div>

          <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Please enter valid email' }]}>
            <Input placeholder="Email" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="role" label="Role" rules={[{ required: true }]}>
              <Select placeholder="Select role">
                <Select.Option value="admin">Admin</Select.Option>
                <Select.Option value="cashier">Cashier</Select.Option>
                <Select.Option value="manager">Manager</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="isActive" label="Status" valuePropName="checked">
              <Select placeholder="Select status">
                <Select.Option value={true}>Active</Select.Option>
                <Select.Option value={false}>Inactive</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => { setIsModalOpen(false); setEditingUser(null); form.resetFields(); }}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={loading} className="bg-[#0A66C2]">
              {editingUser ? 'Update' : 'Create'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
