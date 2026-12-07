import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../models/common_models.dart';
import '../../services/api_service.dart';

class InvoicesScreen extends StatefulWidget {
  final String memberId;

  const InvoicesScreen({super.key, required this.memberId});

  @override
  State<InvoicesScreen> createState() => _InvoicesScreenState();
}

class _InvoicesScreenState extends State<InvoicesScreen> {
  List<InvoiceRecord> _invoices = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadInvoices();
  }

  Future<void> _loadInvoices() async {
    setState(() => _isLoading = true);
    final list = await ApiService().getInvoices(widget.memberId);
    if (mounted) {
      setState(() {
        _invoices = list;
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Billing & Invoices'),
        actions: [
          IconButton(
            onPressed: _loadInvoices,
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLimeDark),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppTheme.primaryLimeDark))
          : _invoices.isEmpty
              ? const Center(child: Text('No invoice records found for your account.', style: TextStyle(color: AppTheme.textMuted)))
              : ListView.separated(
                  padding: const EdgeInsets.all(20),
                  itemCount: _invoices.length,
                  separatorBuilder: (ctx, i) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final inv = _invoices[index];
                    final isPaid = inv.status.toLowerCase().contains('paid') && inv.dueAmount <= 0;

                    return Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        color: AppTheme.bgSurface,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: AppTheme.bgCardBorder),
                        boxShadow: AppTheme.cardShadow,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                inv.id,
                                style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w900,
                                  color: AppTheme.primaryLimeDark,
                                  letterSpacing: 0.5,
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: isPaid ? AppTheme.primaryLimeLight : AppTheme.accentRose.withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(
                                    color: isPaid ? AppTheme.primaryLimeDark.withValues(alpha: 0.3) : AppTheme.accentRose,
                                    width: 1,
                                  ),
                                ),
                                child: Text(
                                  inv.status.toUpperCase(),
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    color: isPaid ? AppTheme.primaryLimeDeep : AppTheme.accentRose,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          Text(
                            inv.items.join(', '),
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                              color: AppTheme.textDark,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Date: ${inv.date} • Mode: ${inv.paymentMode}',
                            style: const TextStyle(fontSize: 11, color: AppTheme.textMuted),
                          ),
                          const SizedBox(height: 14),
                          const Divider(color: AppTheme.bgCardBorder, height: 1),
                          const SizedBox(height: 12),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Amount Billed', style: TextStyle(fontSize: 10, color: AppTheme.textMuted)),
                                  Text(
                                    '₹${inv.amount.round()}',
                                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: AppTheme.textDark),
                                  ),
                                ],
                              ),
                              if (inv.dueAmount > 0)
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    const Text('Balance Due', style: TextStyle(fontSize: 10, color: AppTheme.accentRose)),
                                    Text(
                                      '₹${inv.dueAmount.round()}',
                                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: AppTheme.accentRose),
                                    ),
                                  ],
                                )
                              else
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    const Text('Paid in Full', style: TextStyle(fontSize: 10, color: AppTheme.primaryLimeDeep)),
                                    Text(
                                      '₹${inv.paidAmount.round()}',
                                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: AppTheme.primaryLimeDark),
                                    ),
                                  ],
                                ),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
    );
  }
}
