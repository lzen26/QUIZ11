'use client';
import React, { useEffect, useState } from 'react';
import {
  Layout,
  Typography,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Popconfirm,
  message,
  Spin,
} from 'antd';

const { Content } = Layout;
const { Title } = Typography;

let mockStudents = [
  { id: 1, name: 'Budi Santoso', email: 'budi@gmail.com', city: 'Jakarta' },
  { id: 2, name: 'Siti Aminah', email: 'siti@gmail.com', city: 'Bandung' },
];

const api = {
  async getAll() {
    await new Promise((r) => setTimeout(r, 300));
    return [...mockStudents];
  },
  async create(data) {
    await new Promise((r) => setTimeout(r, 300));
    const newStudent = { id: Date.now(), ...data };
    mockStudents.push(newStudent);
    return newStudent;
  },
  async update(id, data) {
    await new Promise((r) => setTimeout(r, 300));
    const index = mockStudents.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Not found');
    mockStudents[index] = { ...mockStudents[index], ...data };
    return mockStudents[index];
  },
  async delete(id) {
    await new Promise((r) => setTimeout(r, 300));
    mockStudents = mockStudents.filter((s) => s.id !== id);
    return { message: 'Deleted' };
  },
};

export default function StudentsCRUD() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [current, setCurrent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.getAll();
      setStudents(data);
      setFiltered(data);
    } catch {
      message.error('Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔍 Filter real-time
  useEffect(() => {
    const f = students.filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(f);
  }, [search, students]);

  const openAdd = () => {
    setIsEdit(false);
    form.resetFields();
    setModalVisible(true);
  };

  const openEdit = (record) => {
    setIsEdit(true);
    setCurrent(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await api.update(current.id, values);
        message.success('Data siswa berhasil diperbarui');
      } else {
        await api.create(values);
        message.success('Siswa baru berhasil ditambahkan');
      }
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch {
      message.error('Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record) => {
    setLoading(true);
    try {
      await api.delete(record.id);
      message.success('Siswa berhasil dihapus');
      fetchData();
    } catch {
      message.error('Gagal menghapus data');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Nama', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Kota', dataIndex: 'city', key: 'city' },
    {
      title: 'Aksi',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="primary" onClick={() => openEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title={`Hapus ${record.name}?`}
            okText="Hapus"
            cancelText="Batal"
            onConfirm={() => handleDelete(record)}
          >
            <Button danger>Hapus</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ padding: 24 }}>
      <Content
        style={{
          background: '#fff',
          padding: 24,
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}
      >
        <Title level={3}>CRUD Siswa (Ant Design + Mock API)</Title>

        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={openAdd}>
            Tambah Siswa
          </Button>
          <Button onClick={fetchData}>Refresh</Button>

          {/* ✅ FIX: Ganti addonAfter jadi Space.Compact */}
          <Space.Compact>
            <Input
              placeholder="Cari nama siswa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Space.Compact>
        </Space>

        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filtered}
            rowKey="id"
            bordered
            pagination={{ pageSize: 6 }}
          />
        </Spin>

        {/* Modal Form */}
        <Modal
          title={isEdit ? 'Edit Siswa' : 'Tambah Siswa'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          destroyOnHidden // ✅ FIX: ganti dari destroyOnClose ke destroyOnHidden
        >
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Form.Item
              label="Nama"
              name="name"
              rules={[{ required: true, message: 'Nama wajib diisi' }]}
            >
              <Input placeholder="Masukkan nama siswa" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Email wajib diisi' },
                { type: 'email', message: 'Format email tidak valid' },
              ]}
            >
              <Input placeholder="Masukkan email" />
            </Form.Item>

            <Form.Item
              label="Kota"
              name="city"
              rules={[{ required: true, message: 'Kota wajib diisi' }]}
            >
              <Input placeholder="Masukkan kota" />
            </Form.Item>

            <Form.Item style={{ textAlign: 'right' }}>
              <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>
                Batal
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {isEdit ? 'Perbarui' : 'Simpan'}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
}
