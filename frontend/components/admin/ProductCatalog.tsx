'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import toast from 'react-hot-toast';
import { categoriesAPI, formatPrice, productsAPI } from '@/lib/api';

interface Category {
  id: number;
  name: string;
}

interface ProductImage {
  id: number;
  image_url: string;
  is_primary: boolean;
}

interface Product {
  id: number;
  name: string;
  category_id: number | null;
  category_name?: string;
  price: number;
  gold_weight: number;
  purity: '14k' | '18k' | '22k';
  making_charges: number;
  description: string | null;
  occasion: string | null;
  stock_quantity: number;
  is_featured: boolean;
  is_new: boolean;
  primary_image?: string | null;
}

interface ProductForm {
  name: string;
  category_id: string;
  gold_weight: string;
  purity: '14k' | '18k' | '22k';
  making_charges: string;
  description: string;
  occasion: string;
  stock_quantity: string;
  is_featured: boolean;
  is_new: boolean;
}

interface ProductCatalogProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  goldRates: { rate_22k: number; rate_18k: number; rate_14k: number } | null;
}

const EMPTY_FORM: ProductForm = {
  name: '',
  category_id: '',
  gold_weight: '',
  purity: '22k',
  making_charges: '0',
  description: '',
  occasion: '',
  stock_quantity: '0',
  is_featured: false,
  is_new: true,
};

const inputClass = 'input-gold';

export default function ProductCatalog({ products, setProducts, goldRates }: ProductCatalogProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  useEffect(() => {
    categoriesAPI.get()
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => toast.error('Could not load product categories.'));
  }, []);

  useEffect(() => {
    const urls = newImages.map(file => URL.createObjectURL(file));
    setNewImagePreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [newImages]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter(product =>
      product.name.toLowerCase().includes(query) ||
      (product.category_name || '').toLowerCase().includes(query)
    );
  }, [products, search]);

  const priceEstimate = useMemo(() => {
    if (!goldRates || !form.gold_weight) return null;
    const rate = Number(form.purity === '22k' ? goldRates.rate_22k :
      form.purity === '18k' ? goldRates.rate_18k : goldRates.rate_14k);
    const weight = Number(form.gold_weight);
    const makingCharges = Number(form.making_charges || 0);
    if (![rate, weight, makingCharges].every(Number.isFinite) || weight <= 0) return null;
    return Math.round(weight * rate + makingCharges);
  }, [form.gold_weight, form.making_charges, form.purity, goldRates]);

  const openNewProduct = () => {
    setForm({ ...EMPTY_FORM, category_id: categories[0] ? String(categories[0].id) : '' });
    setEditingId(null);
    setImages([]);
    setNewImages([]);
    setEditorOpen(true);
  };

  const openEditProduct = async (product: Product) => {
    setEditorOpen(true);
    setLoadingProduct(true);
    setEditingId(product.id);
    setImages([]);
    setNewImages([]);
    setForm({
      name: product.name,
      category_id: product.category_id ? String(product.category_id) : '',
      gold_weight: String(product.gold_weight ?? ''),
      purity: product.purity,
      making_charges: String(product.making_charges ?? 0),
      description: product.description || '',
      occasion: product.occasion || '',
      stock_quantity: String(product.stock_quantity ?? 0),
      is_featured: Boolean(product.is_featured),
      is_new: Boolean(product.is_new),
    });

    try {
      const { data } = await productsAPI.getById(product.id);
      setImages(data.data.images || []);
    } catch {
      toast.error('Could not load this product’s images.');
      setEditorOpen(false);
    } finally {
      setLoadingProduct(false);
    }
  };

  const closeEditor = () => {
    if (saving) return;
    setEditorOpen(false);
    setNewImages([]);
  };

  const selectImages = (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files);
    if (selected.length > 6) {
      toast.error('Select up to 6 images at a time.');
      return;
    }
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalid = selected.find(file => !validTypes.includes(file.type) || file.size > 5 * 1024 * 1024);
    if (invalid) {
      toast.error('Images must be JPG, PNG, or WebP and no larger than 5 MB each.');
      return;
    }
    setNewImages(selected);
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const weight = Number(form.gold_weight);
    const makingCharges = Number(form.making_charges);
    const stock = Number(form.stock_quantity);
    const categoryId = Number(form.category_id);

    if (!form.name.trim() || !Number.isInteger(categoryId) || categoryId < 1) {
      toast.error('Enter a product name and choose a category.');
      return;
    }
    if (!Number.isFinite(weight) || weight <= 0 ||
        !Number.isFinite(makingCharges) || makingCharges < 0 ||
        !Number.isInteger(stock) || stock < 0) {
      toast.error('Check the weight, making charges, and stock values.');
      return;
    }
    if (!priceEstimate || !Number.isFinite(priceEstimate)) {
      toast.error('A valid gold rate is required before saving this product.');
      return;
    }
    if (!editingId && newImages.length === 0) {
      toast.error('Upload at least one product image.');
      return;
    }
    if (editingId && images.length === 0 && newImages.length === 0) {
      toast.error('Upload at least one product image.');
      return;
    }

    setSaving(true);
    let savedProductId = editingId;
    let detailsSaved = false;
    let imageUploadAttempted = false;
    try {
      const payload = {
        name: form.name.trim(),
        category_id: categoryId,
        price: priceEstimate,
        gold_weight: weight,
        purity: form.purity,
        making_charges: makingCharges,
        description: form.description.trim(),
        occasion: form.occasion.trim(),
        stock_quantity: stock,
        is_featured: form.is_featured,
        is_new: form.is_new,
      };

      if (savedProductId) {
        await productsAPI.update(savedProductId, payload);
      } else {
        const { data } = await productsAPI.create(payload);
        savedProductId = data.productId;
        setEditingId(savedProductId);
      }
      if (savedProductId === null) {
        throw new Error('The server did not return the saved product ID.');
      }
      detailsSaved = true;

      if (newImages.length) {
        const upload = new FormData();
        newImages.forEach(file => upload.append('images', file));
        upload.append('is_primary', 'true');
        imageUploadAttempted = true;
        await productsAPI.uploadImages(savedProductId, upload);
        imageUploadAttempted = false;
        setNewImages([]);
      }

      const { data: productData } = await productsAPI.getById(savedProductId);
      setImages(productData.data.images || []);
      const { data } = await productsAPI.getAll({ limit: 100 });
      setProducts(data.data || []);
      setEditorOpen(false);
      toast.success(editingId ? 'Product updated.' : 'Product added to the catalog.');
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      if (detailsSaved && imageUploadAttempted) {
        toast.error(message || 'Product details were saved, but image upload failed. Retry to finish uploading its photos.');
      } else if (detailsSaved) {
        setEditorOpen(false);
        toast.error('Product was saved, but the catalog could not refresh. Reload the admin page to verify it.');
      } else {
        toast.error(message || 'Could not save the product. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const removeImage = async (image: ProductImage) => {
    if (!editingId || !confirm('Remove this product image?')) return;
    try {
      await productsAPI.deleteImage(editingId, image.id);
      const remainingImages = images.filter(item => item.id !== image.id);
      setImages(remainingImages);
      const primaryImage = remainingImages.find(item => item.is_primary)?.image_url || null;
      setProducts(current => current.map(product =>
        product.id === editingId ? { ...product, primary_image: primaryImage } : product
      ));
      toast.success('Image removed.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Could not remove the image.');
    }
  };

  const deleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}" from the catalog?`)) return;
    try {
      await productsAPI.delete(product.id);
      setProducts(current => current.filter(item => item.id !== product.id));
      toast.success('Product deleted.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Could not delete the product.');
    }
  };

  const setField = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  return (
    <section>
      <div className="flex flex-col gap-4 mb-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">Product Catalog</h1>
          <p className="text-sm text-gray-500 mt-1">Add designs, update product details, and manage photos.</p>
        </div>
        <button onClick={openNewProduct} className="btn-gold px-5 py-3 text-black font-semibold text-sm rounded-sm">
          + Add Product
        </button>
      </div>

      <div className="bg-white rounded-sm border border-gray-100 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <label className="sr-only" htmlFor="catalog-search">Search products</label>
          <input
            id="catalog-search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search products or categories..."
            className={inputClass}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[780px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Product','Category','Purity','Weight','Price','Stock','Tags','Actions'].map(label => (
                  <th key={label} className="text-left py-3 px-4 text-gray-400 font-medium text-[12px]">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {product.primary_image ? (
                        <Image src={product.primary_image} alt="" width={44} height={44} className="w-11 h-11 object-cover rounded" />
                      ) : (
                        <div className="w-11 h-11 bg-champ rounded flex items-center justify-center" aria-hidden="true">💍</div>
                      )}
                      <span className="font-semibold text-[13px] max-w-[190px] truncate">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500 text-[12px]">{product.category_name || '—'}</td>
                  <td className="py-3 px-4"><span className="bg-champ text-[11px] px-2 py-0.5 rounded">{product.purity?.toUpperCase()}</span></td>
                  <td className="py-3 px-4 text-gray-500">{product.gold_weight}g</td>
                  <td className="py-3 px-4 font-semibold">{formatPrice(Number(product.price))}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[11px] font-semibold ${product.stock_quantity === 0 ? 'text-red-500' : 'text-green-600'}`}>
                      {product.stock_quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[11px] text-gray-500">
                    {product.is_featured ? 'Featured ' : ''}{product.is_new ? 'New' : ''}
                    {!product.is_featured && !product.is_new ? '—' : ''}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <button onClick={() => openEditProduct(product)} className="text-gold-dark text-[11px] font-semibold hover:underline">
                        Edit
                      </button>
                      <button onClick={() => deleteProduct(product)} className="text-red-400 text-[11px] hover:text-red-600">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredProducts.length && (
                <tr><td colSpan={8} className="py-12 text-center text-sm text-gray-400">No products match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-white w-full max-w-3xl my-6 rounded-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="font-playfair text-xl font-bold">{editingId ? 'Edit Product' : 'Add Product'}</h2>
                <p className="text-xs text-gray-500 mt-1">Product price is calculated from gold rate, weight, and making charges.</p>
              </div>
              <button onClick={closeEditor} disabled={saving} className="text-gray-500 text-2xl leading-none disabled:opacity-40" aria-label="Close product form">
                &times;
              </button>
            </div>

            {loadingProduct ? (
              <div className="p-12 text-center text-gray-500">Loading product details...</div>
            ) : (
              <form onSubmit={saveProduct} className="p-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-xs text-gray-600">
                    Product name *
                    <input required maxLength={200} value={form.name} onChange={event => setField('name', event.target.value)} className={`${inputClass} mt-1.5`} />
                  </label>
                  <label className="text-xs text-gray-600">
                    Category *
                    <select required value={form.category_id} onChange={event => setField('category_id', event.target.value)} className={`${inputClass} mt-1.5`}>
                      <option value="">Select category</option>
                      {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </label>
                  <label className="text-xs text-gray-600">
                    Purity *
                    <select value={form.purity} onChange={event => setField('purity', event.target.value as ProductForm['purity'])} className={`${inputClass} mt-1.5`}>
                      <option value="22k">22K</option>
                      <option value="18k">18K</option>
                      <option value="14k">14K</option>
                    </select>
                  </label>
                  <label className="text-xs text-gray-600">
                    Gold weight (grams) *
                    <input required type="number" min="0.001" step="0.001" value={form.gold_weight} onChange={event => setField('gold_weight', event.target.value)} className={`${inputClass} mt-1.5`} />
                  </label>
                  <label className="text-xs text-gray-600">
                    Making charges (₹) *
                    <input required type="number" min="0" step="1" value={form.making_charges} onChange={event => setField('making_charges', event.target.value)} className={`${inputClass} mt-1.5`} />
                  </label>
                  <label className="text-xs text-gray-600">
                    Stock quantity *
                    <input required type="number" min="0" step="1" value={form.stock_quantity} onChange={event => setField('stock_quantity', event.target.value)} className={`${inputClass} mt-1.5`} />
                  </label>
                  <label className="text-xs text-gray-600 sm:col-span-2">
                    Occasion
                    <input maxLength={100} value={form.occasion} onChange={event => setField('occasion', event.target.value)} placeholder="Wedding, Daily Wear, Festive..." className={`${inputClass} mt-1.5`} />
                  </label>
                  <label className="text-xs text-gray-600 sm:col-span-2">
                    Description
                    <textarea rows={3} value={form.description} onChange={event => setField('description', event.target.value)} className={`${inputClass} mt-1.5`} />
                  </label>
                </div>

                <div className="flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" checked={form.is_featured} onChange={event => setField('is_featured', event.target.checked)} />
                    Featured design
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" checked={form.is_new} onChange={event => setField('is_new', event.target.checked)} />
                    Mark as new
                  </label>
                  <div className="ml-auto text-sm font-semibold text-gray-800">
                    Estimated price: {priceEstimate ? formatPrice(priceEstimate) : '—'}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <label className="block text-xs text-gray-600 font-medium mb-2">
                    Product photos {editingId ? '(add up to 6 per upload)' : '* (up to 6)'}
                  </label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => selectImages(event.target.files)} className="block w-full text-sm text-gray-600" />
                  <p className="text-[11px] text-gray-400 mt-1">JPG, PNG, or WebP; maximum 5 MB each. The first new image becomes the main photo.</p>

                  {(images.length > 0 || newImages.length > 0) && (
                    <div className="flex flex-wrap gap-3 mt-4">
                      {images.map(image => (
                        <div key={image.id} className="relative">
                          <Image src={image.image_url} alt={image.is_primary ? 'Main product photo' : 'Product photo'} width={84} height={84} className="w-[84px] h-[84px] object-cover rounded border border-gray-200" />
                          {image.is_primary && <span className="absolute left-1 bottom-1 bg-black/70 text-white text-[9px] px-1 rounded">MAIN</span>}
                          <button type="button" onClick={() => removeImage(image)} className="absolute -right-2 -top-2 w-6 h-6 rounded-full bg-red-600 text-white text-sm" aria-label="Remove product photo">×</button>
                        </div>
                      ))}
                      {newImages.map((file, index) => (
                        <div key={`${file.name}-${file.lastModified}`} className="relative">
                          {newImagePreviews[index] && (
                            <Image src={newImagePreviews[index]} alt={`New product photo ${index + 1}`} width={84} height={84} unoptimized className="w-[84px] h-[84px] object-cover rounded border border-gray-200" />
                          )}
                          {index === 0 && <span className="absolute left-1 bottom-1 bg-black/70 text-white text-[9px] px-1 rounded">MAIN AFTER UPLOAD</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                  <button type="button" onClick={closeEditor} disabled={saving} className="px-5 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-sm disabled:opacity-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving || loadingProduct} className="btn-gold px-6 py-2.5 text-black font-semibold text-sm rounded-sm disabled:opacity-60">
                    {saving ? 'Saving product...' : editingId ? 'Save Changes' : 'Add to Catalog'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
