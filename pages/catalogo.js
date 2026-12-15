import Head from 'next/head'
import Icon from '../components/Icon'
import ProductForm from '../components/catalog/ProductForm'
import EditModal from '../components/catalog/EditModal'
import CatalogTable from '../components/catalog/CatalogTable'
import { usePainel } from '../components/Layout'
import styles from '../styles/Painel.module.css'

// Rota /catalogo: cadastro e edição de produtos.
export default function Catalogo() {
  const { catalog, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit } = usePainel()
  return (
    <main className={styles.catalogo}>
      <Head><title>Easy Tech · Catálogo</title></Head>
      <section className={styles.cadastro} aria-labelledby="cad-titulo">
        <h2 id="cad-titulo">Cadastrar produto</h2>
        <form onSubmit={e => { e.preventDefault(); addProduct() }}>
          <ProductForm values={form} onChange={(k, v) => setForm(f => ({ ...f, [k]: v }))} />
          <button type="submit" className="btn"><Icon nome="plus" />Adicionar ao catálogo</button>
        </form>
      </section>
      <CatalogTable products={catalog} sync={syncMsg} onRetry={loadCatalog} onEdit={openEdit} onDelete={deleteProduct} />
      {editModal && (
        <EditModal product={editModal} values={editForm} onChange={(k, v) => setEditForm(f => ({ ...f, [k]: v }))}
          onCancel={() => setEditModal(null)} onSave={saveEdit} />
      )}
    </main>
  )
}
